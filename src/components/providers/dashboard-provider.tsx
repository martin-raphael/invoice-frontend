'use client'

import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { usePathname } from 'next/navigation'

interface DashboardContextType {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  activeView: string
  setActiveView: (view: string) => void
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState('overview')
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()

  // Update active view based on current path
  useEffect(() => {
    const path = pathname.split('/').pop() || 'overview'
    setActiveView(path)
  }, [pathname])

  // Close mobile sidebar when route changes
  useEffect(() => {
    const handleRouteChange = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false)
      }
    }

    handleRouteChange()
  }, [pathname])

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false) // Always close mobile overlay on desktop
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const value = {
    sidebarOpen,
    setSidebarOpen,
    activeView,
    setActiveView,
    isCollapsed,
    setIsCollapsed,
  }

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider')
  }
  return context
}