import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  BookOpen, 
  Home, 
  Settings, 
  Brain,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

const Layout = () => {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Configuración', href: '/settings', icon: Settings },
  ]

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-neutral-900"> {/* Main background */}
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-neutral-900/80" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-neutral-800"> {/* Mobile sidebar background */}
          <div className="flex h-16 items-center justify-between px-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold text-neutral-100">StudyAI</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-neutral-400 hover:text-neutral-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(item.href)
                      ? 'bg-primary-500/10 text-primary-300'
                      : 'text-neutral-300 hover:bg-neutral-700 hover:text-neutral-100'
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-neutral-800 border-r border-neutral-700"> {/* Desktop sidebar background */}
          <div className="flex h-16 items-center px-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold text-neutral-100">StudyAI</span>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(item.href)
                      ? 'bg-primary-500/10 text-primary-300'
                      : 'text-neutral-300 hover:bg-neutral-700 hover:text-neutral-100'
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="flex-shrink-0 p-4 border-t border-neutral-700">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-primary-500/10 flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary-400" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-neutral-100 truncate">
                  Estudiante
                </p>
                <p className="text-xs text-neutral-400 truncate">
                  Plataforma de Estudio
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-neutral-700 bg-neutral-800 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8"> {/* Top bar background */}
          <button
            type="button"
            className="-m-2.5 p-2.5 text-neutral-300 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1"></div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-neutral-700" />
              <div className="flex items-center space-x-2">
                <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-neutral-400">Conectado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout
