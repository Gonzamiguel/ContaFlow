'use client'

import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Edit } from 'lucide-react'
import { format } from 'date-fns'

interface AdminPanelProps {
  onClientsUpdated: () => void
}

export function AdminPanel({ onClientsUpdated }: AdminPanelProps) {
  const [clients, setClients] = useState<any[]>([])
  const [activityLog, setActivityLog] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<any>(null)
  const [formData, setFormData] = useState({ name: '', cuit: '' })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const supabase = getSupabaseClient()

  // Get current user ID and load data
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)
      if (user?.id) {
        loadData()
      }
    }
    getCurrentUser()
  }, [supabase])

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.log('No hay usuario autenticado')
        setLoading(false)
        return
      }

      console.log('Cargando clientes para user_id:', user.id)

      // Filter by current user_id - RLS will also enforce this
      const [clientsRes, logRes] = await Promise.all([
        supabase
          .from('clients')
          .select('*')
          .eq('user_id', user.id)
          .order('name'),
        supabase
          .from('activity_log')
          .select('*, clients(name)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(100)
      ])

      if (clientsRes.error) {
        console.error('Error cargando clientes:', clientsRes.error)
        throw clientsRes.error
      }
      if (logRes.error) {
        console.error('Error cargando log:', logRes.error)
        throw logRes.error
      }

      console.log('Clientes cargados:', clientsRes.data)
      setClients(clientsRes.data || [])
      setActivityLog(logRes.data || [])
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveClient = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('Error: No se pudo obtener el usuario actual')
        return
      }

      if (editingClient) {
        // Update: ensure user_id matches (RLS will enforce this)
        const { error } = await supabase
          .from('clients')
          .update(formData)
          .eq('id', editingClient.id)
          .eq('user_id', user.id) // Extra security check
        if (error) throw error
      } else {
        // Insert: automatically assign current user_id
        console.log('Creando cliente con user_id:', user.id, 'Datos:', formData)
        const { data: newClient, error } = await supabase
          .from('clients')
          .insert([{
            ...formData,
            user_id: user.id
          }])
          .select()
          .single()
        
        if (error) {
          console.error('Error creando cliente:', error)
          throw error
        }
        
        console.log('Cliente creado exitosamente:', newClient)
      }
      setDialogOpen(false)
      setEditingClient(null)
      setFormData({ name: '', cuit: '' })
      
      // Reload data after a short delay to ensure DB consistency
      await loadData()
      onClientsUpdated()
    } catch (err: any) {
      alert('Error: ' + err.message)
    }
  }

  const handleDeleteClient = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('Error: No se pudo obtener el usuario actual')
        return
      }

      // Delete: ensure user_id matches (RLS will enforce this)
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id) // Extra security check
      if (error) throw error
      loadData()
      onClientsUpdated()
    } catch (err: any) {
      alert('Error: ' + err.message)
    }
  }

  const handleEditClient = (client: any) => {
    setEditingClient(client)
    setFormData({ name: client.name, cuit: client.cuit })
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <div className="space-y-6">
      {/* CRUD de Clientes */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Gestión de Clientes</CardTitle>
              <CardDescription>Administra los clientes del sistema</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditingClient(null); setFormData({ name: '', cuit: '' }) }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Cliente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingClient ? 'Editar Cliente' : 'Nuevo Cliente'}</DialogTitle>
                  <DialogDescription>
                    {editingClient ? 'Modifica los datos del cliente' : 'Agrega un nuevo cliente al sistema'}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Nombre del cliente"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cuit">CUIT</Label>
                    <Input
                      id="cuit"
                      value={formData.cuit}
                      onChange={(e) => setFormData({ ...formData, cuit: e.target.value })}
                      placeholder="20-12345678-9"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveClient}>
                    {editingClient ? 'Guardar Cambios' : 'Crear Cliente'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>CUIT</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>{client.cuit}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEditClient(client)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteClient(client.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Log de Actividad */}
      <Card>
        <CardHeader>
          <CardTitle>Log de Actividad</CardTitle>
          <CardDescription>Historial de procesamiento de archivos</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Archivo</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activityLog.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    {format(new Date(log.created_at), 'dd/MM/yyyy HH:mm')}
                  </TableCell>
                  <TableCell>{log.user_email || '-'}</TableCell>
                  <TableCell>{(log.clients as any)?.name || '-'}</TableCell>
                  <TableCell className="max-w-xs truncate">{log.file_name || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={log.validation_status === 'valid' ? 'success' : 'destructive'}>
                      {log.validation_status === 'valid' ? 'Válido' : 'Error'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

