import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fileId = searchParams.get('file_id')

    if (!fileId) {
      return NextResponse.json(
        { error: 'file_id es requerido' },
        { status: 400 }
      )
    }

    // Call FastAPI backend to generate Excel
    const fastApiUrl = process.env.FASTAPI_URL || 'http://localhost:8000'
    const response = await fetch(`${fastApiUrl}/api/download-excel?file_id=${fileId}`, {
      method: 'GET',
    })

    if (!response.ok) {
      throw new Error('Error al generar el Excel')
    }

    const blob = await response.blob()

    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="extracto.xlsx"`,
      },
    })
  } catch (error: any) {
    console.error('Error downloading Excel:', error)
    return NextResponse.json(
      { error: error.message || 'Error al descargar el archivo' },
      { status: 500 }
    )
  }
}

