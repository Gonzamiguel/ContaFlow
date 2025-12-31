'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Download, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
import { format } from 'date-fns'

interface ValidationScreenProps {
  result: any
  onReset: () => void
  userId: string
}

export function ValidationScreen({ result, onReset, userId }: ValidationScreenProps) {
  const isValid = result.integrity_check?.is_valid || false
  const integrityCheck = result.integrity_check || {}
  const transactions = result.transactions || []
  const previewRows = [
    ...transactions.slice(0, 3),
    ...transactions.slice(-3)
  ]

  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/download-excel?file_id=${result.file_id}`)
      if (!response.ok) throw new Error('Error al descargar')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `extracto_${result.client_name}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error: any) {
      alert('Error al descargar: ' + error.message)
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onReset}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver
      </Button>

      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Validación de Integridad</CardTitle>
          <CardDescription>
            Auditoría de saldos del extracto bancario
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Resumen Numérico */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-600 mb-1">Saldo Inicial</p>
              <p className="text-2xl font-bold text-slate-800">
                ${integrityCheck.initial_balance?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-700 mb-1">Total Ingresos (+)</p>
              <p className="text-2xl font-bold text-green-800">
                ${integrityCheck.total_credits?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-red-700 mb-1">Total Egresos (-)</p>
              <p className="text-2xl font-bold text-red-800">
                ${integrityCheck.total_debits?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
              </p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-700 mb-1">Saldo Final Calculado</p>
              <p className="text-2xl font-bold text-blue-800">
                ${integrityCheck.calculated_final_balance?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
              </p>
            </div>
          </div>

          {/* Validación Crucial */}
          <div className="flex flex-col items-center space-y-4 p-6 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <p className="text-sm text-slate-600 mb-2">Saldo Final en PDF</p>
                <p className="text-xl font-semibold text-slate-800">
                  ${integrityCheck.pdf_final_balance?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
                </p>
              </div>
              <div className="text-slate-400">vs</div>
              <div className="text-center">
                <p className="text-sm text-slate-600 mb-2">Saldo Final Calculado</p>
                <p className="text-xl font-semibold text-slate-800">
                  ${integrityCheck.calculated_final_balance?.toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0.00'}
                </p>
              </div>
            </div>
            {isValid ? (
              <Badge variant="success" className="text-lg px-6 py-3">
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Integridad Verificada: Los números coinciden
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-lg px-6 py-3">
                <XCircle className="h-5 w-5 mr-2" />
                Error de coincidencia: Revisar extracto
              </Badge>
            )}
          </div>

          {/* Snapshot de Transacciones */}
          {previewRows.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Vista Previa (Primeras 3 y últimas 3 filas)</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-100">
                      <TableHead>Fecha</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Referencia</TableHead>
                      <TableHead className="text-right">Débito</TableHead>
                      <TableHead className="text-right">Crédito</TableHead>
                      <TableHead className="text-right">Saldo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.map((tx: any, idx: number) => (
                      <TableRow key={idx}>
                        <TableCell>{tx.date || '-'}</TableCell>
                        <TableCell className="max-w-xs truncate">{tx.description || '-'}</TableCell>
                        <TableCell>{tx.reference || '-'}</TableCell>
                        <TableCell className="text-right">
                          {tx.debit ? `$${tx.debit.toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {tx.credit ? `$${tx.credit.toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {tx.balance ? `$${tx.balance.toLocaleString('es-AR', { minimumFractionDigits: 2 })}` : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Botón de Descarga */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleDownload}
              size="lg"
              className="min-w-[300px]"
              disabled={!isValid}
            >
              <Download className="h-5 w-5 mr-2" />
              Descargar Excel Verificado (.xlsx)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

