'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, CheckCircle2, Shield, Zap, Clock, FileCheck, TrendingUp, Sparkles } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <FileCheck className="h-6 w-6 text-blue-400" />
            <span className="text-2xl font-bold text-white">ContaFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-slate-300 hover:text-white">
                Iniciar Sesión
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Empezar Ahora
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <span className="text-sm text-blue-300 font-medium">Garantía de Conciliación 10x</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Dejá de ser un{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              Data-Entry
            </span>
            <br />
            Automatizá tus extractos bancarios con{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
              precisión quirúrgica
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Convertí <span className="text-white font-semibold">meses de carga manual</span> en asientos contables validados en{' '}
            <span className="text-green-400 font-bold">30 segundos</span>.
            <br />
            <span className="text-blue-400 font-semibold">Si no conciliamos al centavo, no pagás.</span>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/signup">
              <Button size="lg" className="text-lg px-8 py-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg shadow-blue-500/50">
                Empezar ahora - Garantía de Conciliación 10x
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-slate-600 text-slate-300 hover:bg-slate-800">
                Ya tengo cuenta
              </Button>
            </Link>
          </div>

          {/* Trust Badge */}
          <div className="flex items-center justify-center gap-6 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-400" />
              <span>Validación Automática</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-400" />
              <span>30 Segundos</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
              <span>100% Preciso</span>
            </div>
          </div>
        </div>
      </section>

      {/* Value Equation Section */}
      <section className="container mx-auto px-4 py-20 bg-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-white mb-16">
            La Ecuación del{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              Valor Real
            </span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Resultado Soñado */}
            <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Resultado Soñado</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-lg leading-relaxed">
                  Contabilidad al día <span className="text-white font-semibold">sin tocar el teclado</span>.
                  Tus extractos se convierten en asientos contables validados automáticamente.
                </p>
              </CardContent>
            </Card>

            {/* Cero Esfuerzo */}
            <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Cero Esfuerzo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-lg leading-relaxed">
                  Olvidate de los <span className="text-white font-semibold">Excel intermedios</span> y el{' '}
                  <span className="text-white font-semibold">tipeo infinito</span>.
                  Subí el PDF y listo.
                </p>
              </CardContent>
            </Card>

            {/* Seguridad Total */}
            <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Seguridad Total</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-lg leading-relaxed">
                  <span className="text-green-400 font-semibold">Semáforo de validación automática</span>:
                  <br />
                  Saldo Inicial + Movimientos = Saldo Final
                  <br />
                  <span className="text-white font-semibold">Si no coincide, no descargas.</span>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              La Oferta{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Irrefutable
              </span>
            </h2>
            <p className="text-xl text-slate-400">
              Todo lo que necesitás para automatizar tu estudio contable
            </p>
          </div>

          <Card className="bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border-2 border-blue-500/50 shadow-2xl shadow-blue-500/20">
            <CardHeader className="text-center pb-8">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 rounded-full px-4 py-2 mb-4">
                <Sparkles className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-blue-300 font-medium">Plan Lanzamiento</span>
              </div>
              <CardTitle className="text-4xl md:text-5xl font-bold text-white mb-6">
                Plan Estudio Eficiente
              </CardTitle>
              
              {/* Price Anchoring Section */}
              <div className="mt-6 space-y-4">
                {/* Price Anchor (Old Price) with Badge on same line */}
                <div className="flex items-center justify-center gap-4">
                  <span className="text-2xl md:text-3xl text-slate-500 line-through font-medium">
                    $20 USD
                  </span>
                  <div className="inline-flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-green-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                    <span>40% OFF</span>
                    <span className="hidden sm:inline">- Lanzamiento</span>
                  </div>
                </div>
                
                {/* Current Price (Highlighted) */}
                <div className="flex flex-col items-center justify-center">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-6xl md:text-7xl font-extrabold text-white leading-none">
                      $12
                    </span>
                    <span className="text-2xl md:text-3xl text-slate-300 font-semibold">USD</span>
                  </div>
                  <p className="text-slate-400 mt-2 text-lg">/ mes</p>
                </div>
                
                {/* Micro-copy */}
                <p className="text-sm text-emerald-400 font-medium mt-4">
                  ✨ Precio promocional garantizado de por vida para los primeros 100 usuarios
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stack de Valor */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-400" />
                  Stack de Valor
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-semibold">Acceso Ilimitado al Procesador IA</span>
                      <p className="text-slate-400 text-sm">Procesa todos los extractos que necesites sin límites</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-semibold">Bonus 1: Exportador Universal</span>
                      <p className="text-slate-400 text-sm">Compatible con Tango, Bejerman, Holistor y más</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-semibold">Bonus 2: Auditoría Anti-Duplicados Automática</span>
                      <p className="text-slate-400 text-sm">Detección inteligente de transacciones duplicadas</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-semibold">Bonus 3: Soporte Prioritario</span>
                      <p className="text-slate-400 text-sm">Configuración de nuevos bancos con prioridad</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-600">
                <Link href="/signup" className="block">
                  <Button size="lg" className="w-full text-lg py-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg">
                    Empezar Ahora - Garantía 10x
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <p className="text-center text-sm text-emerald-400 font-medium mt-4">
                  Precio promocional garantizado de por vida para los primeros 100 usuarios
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Risk Reversal / Guarantee Section */}
      <section className="container mx-auto px-4 py-20 bg-gradient-to-br from-green-900/20 via-slate-800 to-green-900/20 border-y border-green-500/20">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-2 border-green-500/50">
            <CardContent className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                    <Shield className="h-10 w-10 text-white" />
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                    Garantía de Riesgo Inverso
                  </h3>
                  <p className="text-lg text-slate-200 leading-relaxed">
                    Si el sistema <span className="text-white font-bold">no valida correctamente</span> tus saldos,
                    te devolvemos el <span className="text-green-400 font-bold">100% de tu dinero</span> y te regalamos el mes siguiente.
                  </p>
                  <p className="text-slate-300 mt-4 text-sm">
                    Sin preguntas. Sin condiciones. Tu satisfacción garantizada.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-white mb-4">
            Cómo Funciona
          </h2>
          <p className="text-xl text-slate-400 text-center mb-16">
            Tres pasos. Treinta segundos. Resultado garantizado.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">1</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Subí el PDF</h3>
              <p className="text-slate-300 leading-relaxed">
                Arrastra y suelta tu extracto bancario. Soporta todos los formatos de los principales bancos argentinos.
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">2</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">IA Valida</h3>
              <p className="text-slate-300 leading-relaxed">
                Nuestra inteligencia artificial extrae los datos y verifica que los saldos coincidan al centavo.
              </p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">3</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Descargá Excel</h3>
              <p className="text-slate-300 leading-relaxed">
                Tu archivo Excel verificado, listo para importar a tu sistema contable. Formato profesional garantizado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-2xl p-12 border border-blue-500/30 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            ¿Listo para dejar de ser un Data-Entry?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Únete a contadores que ya están ahorrando horas cada semana
          </p>
          <Link href="/signup">
            <Button size="lg" className="text-lg px-8 py-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg shadow-blue-500/50">
              Empezar Ahora - Garantía 10x
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <p className="text-slate-400 text-sm mt-6">
            Sin tarjeta de crédito. Cancela cuando quieras.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <FileCheck className="h-5 w-5 text-blue-400" />
              <span className="text-lg font-semibold text-white">ContaFlow</span>
            </div>
            <div className="text-sm text-slate-400">
              © 2024 ContaFlow. Todos los derechos reservados.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
