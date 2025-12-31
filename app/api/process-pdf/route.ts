import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  try {
    // Get access token from Authorization header
    const authHeader = request.headers.get('Authorization')
    const accessToken = authHeader?.replace('Bearer ', '')
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'No autenticado. Por favor inicia sesión.' },
        { status: 401 }
      )
    }

    // Create Supabase client with the access token in headers
    // This ensures RLS policies work correctly
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    )
    
    // Verify user with token
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)
    
    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json(
        { error: 'Token inválido o expirado. Por favor inicia sesión nuevamente.' },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const clientId = formData.get('client_id') as string
    const bank = formData.get('bank') as string
    // Use authenticated user ID instead of trusting frontend
    const userId = user.id

    if (!file || !clientId || !bank) {
      return NextResponse.json(
        { error: 'Faltan datos requeridos' },
        { status: 400 }
      )
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64File = buffer.toString('base64')

    // Call FastAPI backend for processing
    const fastApiUrl = process.env.FASTAPI_URL || 'http://localhost:8000'
    const backendFormData = new FormData()
    backendFormData.append('file_data', base64File)
    backendFormData.append('file_name', file.name)
    backendFormData.append('client_id', clientId)
    backendFormData.append('bank', bank)
    backendFormData.append('user_id', userId)

    const response = await fetch(`${fastApiUrl}/api/process-pdf`, {
      method: 'POST',
      body: backendFormData,
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || 'Error al procesar el PDF')
    }

    const result = await response.json()

    // Get user email
    const userEmail = user.email || userId

    // Verify that the client belongs to the user (security check)
    // RLS policies should handle this, but we double-check for security
    console.log('Verificando cliente - clientId:', clientId, 'userId:', userId)
    console.log('Tipo de clientId:', typeof clientId, 'Tipo de userId:', typeof userId)
    
    const { data: clientData, error: clientError } = await supabase
      .from('clients')
      .select('id, user_id, name')
      .eq('id', parseInt(clientId))
      .eq('user_id', userId)
      .single()
    
    console.log('Resultado de verificación:', { clientData, clientError })

    if (clientError || !clientData) {
      console.error('Error verificando cliente:', clientError)
      console.error('ClientId recibido:', clientId, 'UserId autenticado:', userId)
      
      // Try to see what clients the user actually has
      const { data: userClients, error: userClientsError } = await supabase
        .from('clients')
        .select('id, name, user_id')
        .eq('user_id', userId)
      
      console.error('Error al obtener clientes del usuario:', userClientsError)
      console.error('Clientes del usuario:', userClients)
      
      // Provide a helpful error message
      let errorMessage = 'El cliente seleccionado no pertenece a tu cuenta.'
      if (userClients && userClients.length === 0) {
        errorMessage = 'No tienes clientes registrados. Por favor crea un cliente primero desde el panel de administración.'
      } else if (userClients && userClients.length > 0) {
        errorMessage = `El cliente seleccionado no pertenece a tu cuenta. Tus clientes son: ${userClients.map(c => c.name).join(', ')}`
      }
      
      return NextResponse.json(
        { 
          error: errorMessage,
          userClients: userClients?.map(c => ({ id: c.id, name: c.name })) || []
        },
        { status: 403 }
      )
    }

    // Save file record with user_id
    const { data: fileRecord, error: fileError } = await supabase
      .from('processed_files')
      .insert({
        client_id: parseInt(clientId),
        user_id: userId,
        file_name: file.name,
        bank: bank,
        validation_status: result.integrity_check?.is_valid ? 'valid' : 'error',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (fileError) {
      console.error('Error saving file record:', fileError)
    }

    // Save activity log
    await supabase.from('activity_log').insert({
      user_id: userId,
      user_email: userEmail,
      client_id: parseInt(clientId),
      file_name: file.name,
      validation_status: result.integrity_check?.is_valid ? 'valid' : 'error',
      created_at: new Date().toISOString(),
    })

    return NextResponse.json({
      ...result,
      file_id: fileRecord?.id,
      client_name: result.client_name,
    })
  } catch (error: any) {
    console.error('Error processing PDF:', error)
    return NextResponse.json(
      { error: error.message || 'Error al procesar el archivo' },
      { status: 500 }
    )
  }
}
