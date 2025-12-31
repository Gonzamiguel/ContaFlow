'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseClient } from '@/lib/supabase'
import { DashboardContent } from '@/components/dashboard/dashboard-content'
import { LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      try {
        const supabaseClient = getSupabaseClient()
        const { data: { session }, error } = await supabaseClient.auth.getSession()
        
        console.log('Dashboard - Verificando sesión:', session ? 'existe' : 'no existe')
        console.log('Dashboard - Error:', error)
        
        if (error) {
          console.error('Error al verificar sesión:', error)
          router.push('/login')
          return
        }
        
        if (!session) {
          console.log('No hay sesión, redirigiendo a login...')
          router.push('/login')
          return
        }
        
        console.log('Sesión válida, usuario:', session.user.email)
        setUser(session.user)
        setLoading(false)
      } catch (error) {
        console.error('Error en checkUser:', error)
        router.push('/login')
      }
    }
    checkUser()
  }, [router])

  const handleLogout = async () => {
    const supabaseClient = getSupabaseClient()
    await supabaseClient.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-800">ContaFlow</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        <DashboardContent user={user} />
      </main>
    </div>
  )
}

