'use client'

import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabase'
import { FileUpload } from './file-upload'
import { ValidationScreen } from './validation-screen'
import { AdminPanel } from './admin-panel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface DashboardContentProps {
  user: any
}

export function DashboardContent({ user }: DashboardContentProps) {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [processingResult, setProcessingResult] = useState<any>(null)
  const supabase = getSupabaseClient()

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    try {
      // Get current user to filter by user_id
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.log('DashboardContent: No hay usuario autenticado')
        setLoading(false)
        return
      }

      console.log('DashboardContent: Cargando clientes para user_id:', user.id)

      // Filter by current user_id - RLS will also enforce this
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', user.id)
        .order('name')

      if (error) {
        console.error('Error cargando clientes:', error)
        throw error
      }
      
      console.log('DashboardContent: Clientees cargados:', data)
      setClients(data || [])
    } catch (err) {
      console.error('Error loading clients:', err)
    } finally {
      setLoading(false)
    }
  }

  const isAdmin = user?.email === 'admin@contaflow.com'

  return (
    <Tabs defaultValue="upload" className="w-full">
      <TabsList className="grid w-full max-w-md grid-cols-2">
        <TabsTrigger value="upload">Cargar Extracto</TabsTrigger>
        {isAdmin && <TabsTrigger value="admin">Administración</TabsTrigger>}
      </TabsList>
      <TabsContent value="upload" className="mt-6">
        {!processingResult ? (
          <FileUpload
            clients={clients}
            onProcessingComplete={setProcessingResult}
            userId={user?.id}
          />
        ) : (
          <ValidationScreen
            result={processingResult}
            onReset={() => setProcessingResult(null)}
            userId={user?.id}
          />
        )}
      </TabsContent>
      {isAdmin && (
        <TabsContent value="admin" className="mt-6">
          <AdminPanel onClientsUpdated={loadClients} />
        </TabsContent>
      )}
    </Tabs>
  )
}

