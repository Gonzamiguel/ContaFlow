'use client'

import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Upload, FileText } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { getSupabaseClient } from '@/lib/supabase'

interface FileUploadProps {
  clients: any[]
  onProcessingComplete: (result: any) => void
  userId: string
}

const BANKS = [
  'Banco Nación',
  'Banco Santander',
  'Banco Galicia',
  'Banco BBVA',
  'Banco Macro',
  'Banco ICBC',
  'Banco HSBC',
  'Banco Credicoop',
  'Banco Supervielle',
  'Banco Patagonia',
  'Otro'
]

export function FileUpload({ clients, onProcessingComplete, userId }: FileUploadProps) {
  const [selectedClient, setSelectedClient] = useState('')
  const [selectedBank, setSelectedBank] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [processing, setProcessing] = useState(false)

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  })

  const handleUpload = async () => {
    if (!file || !selectedClient || !selectedBank) {
      alert('Por favor completa todos los campos')
      return
    }

    // Validate that the selected client belongs to the current user
    const selectedClientObj = clients.find(c => c.id.toString() === selectedClient)
    if (!selectedClientObj) {
      alert('Error: El cliente seleccionado no es válido. Por favor recarga la página.')
      return
    }

    setProcessing(true)

    try {
      const supabase = getSupabaseClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('No estás autenticado. Por favor inicia sesión.')
        return
      }

      // Double-check client ownership
      if (selectedClientObj.user_id !== userId) {
        alert('Error: El cliente seleccionado no pertenece a tu cuenta. Por favor selecciona otro cliente.')
        setProcessing(false)
        return
      }

      const formData = new FormData()
      formData.append('file', file)
      formData.append('client_id', selectedClient)
      formData.append('bank', selectedBank)
      formData.append('user_id', userId)
      formData.append('user_email', session.user.email || '')

      const response = await fetch('/api/process-pdf', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al procesar el archivo')
      }

      const result = await response.json()
      onProcessingComplete(result)
    } catch (error: any) {
      console.error('Error uploading file:', error)
      alert('Error: ' + error.message)
    } finally {
      setProcessing(false)
    }
  }

  if (processing) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
            <p className="text-lg font-medium text-slate-700">
              Analizando estructura y auditando saldos...
            </p>
            <div className="w-full max-w-md space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Nuevo Extracto Bancario</CardTitle>
        <CardDescription>
          Selecciona el cliente y banco, luego carga el archivo PDF
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="client">Cliente</Label>
            <Select value={selectedClient} onValueChange={setSelectedClient}>
              <SelectTrigger id="client">
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id.toString()}>
                    {client.name} - {client.cuit}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank">Banco</Label>
            <Select value={selectedBank} onValueChange={setSelectedBank}>
              <SelectTrigger id="bank">
                <SelectValue placeholder="Selecciona un banco" />
              </SelectTrigger>
              <SelectContent>
                {BANKS.map((bank) => (
                  <SelectItem key={bank} value={bank}>
                    {bank}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Archivo PDF</Label>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-slate-300 hover:border-primary/50'
            }`}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex flex-col items-center space-y-2">
                <FileText className="h-12 w-12 text-primary" />
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-2">
                <Upload className="h-12 w-12 text-slate-400" />
                <p className="text-sm text-slate-600">
                  Arrastra el archivo aquí o haz clic para seleccionar
                </p>
                <p className="text-xs text-slate-500">Solo archivos PDF</p>
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={handleUpload}
          disabled={!file || !selectedClient || !selectedBank}
          className="w-full"
          size="lg"
        >
          Procesar Extracto
        </Button>
      </CardContent>
    </Card>
  )
}

