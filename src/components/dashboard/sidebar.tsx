'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useDashboard } from '@/components/providers/dashboard-provider'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  CreditCard,
  Quote,
  Package,
  X,
  FileTextIcon,
  ChevronLeft,
  ChevronRight,
  Home
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Overview', href: '/dashboard', icon: Home, current: false },
  { name: 'Invoices', href: '/dashboard/invoices', icon: FileText, current: false },
  { name: 'Quotations', href: '/dashboard/quotations', icon: Quote, current: false },
  { name: 'Clients', href: '/dashboard/clients', icon: Users, current: false },
  { name: 'Products', href: '/dashboard/products', icon: Package, current: false },
  { name: 'Payments', href: '/dashboard/payments', icon: CreditCard, current: false },
  { name: 'Templates', href: '/dashboard/templates', icon: FileTextIcon, current: false },
]

export function DashboardSidebar() {
  const { sidebarOpen, setSidebarOpen, activeView, setActiveView } = useDashboard()
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const handleNavigation = (href: string, name: string) => {
    setActiveView(name.toLowerCase())
    router.push(href)
    // Close mobile sidebar after navigation
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64'

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col",
        sidebarWidth,
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Header Section */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center space-x-3 flex-1">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
                InvoiceFlow
              </span>
            </Link>
          )}
          
          {isCollapsed && (
            <div className="flex justify-center w-full">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
            </div>
          )}

          <div className="flex items-center space-x-1">
            {/* Collapse Toggle - Desktop only */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleCollapse}
              className="hidden lg:flex h-8 w-8 p-0"
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>

            {/* Close Button - Mobile only */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* User Info - Only show when not collapsed */}
        {!isCollapsed && (
          <div className="px-4 py-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user?.companyName || 'Your Company'}
                </p>
              </div>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="px-2 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-center">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            
            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.href, item.name)}
                className={cn(
                  "flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group",
                  active
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700",
                  isCollapsed ? "justify-center" : "justify-start"
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn(
                  "h-5 w-5 flex-shrink-0",
                  active ? "text-primary-600 dark:text-primary-400" : "text-gray-400",
                  isCollapsed ? "" : "mr-3"
                )} />
                
                {!isCollapsed && (
                  <span className="truncate">{item.name}</span>
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Settings - Bottom section */}
        <div className={cn(
          "border-t border-gray-200 dark:border-gray-700",
          isCollapsed ? "p-2" : "p-4"
        )}>
          <button 
            onClick={() => handleNavigation('/dashboard/settings', 'Settings')}
            className={cn(
              "flex items-center w-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 group",
              isCollapsed ? "justify-center p-2" : "px-3 py-2 justify-start"
            )}
            title={isCollapsed ? 'Settings' : undefined}
          >
            <Settings className={cn(
              "h-5 w-5 text-gray-400 flex-shrink-0",
              isCollapsed ? "" : "mr-3"
            )} />
            
            {!isCollapsed && <span>Settings</span>}

            {/* Tooltip for collapsed state */}
            {isCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                Settings
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Overlay for mobile when sidebar is open */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  )
}