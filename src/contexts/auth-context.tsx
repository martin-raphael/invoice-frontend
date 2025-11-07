'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { User, authService } from '@/services/auth.service'

interface RegisterData {
  name: string
  email: string
  password: string
  companyName?: string   
  phone?: string         
}

type MessageResponse = { message: string }
interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  verifyEmail: (token: string) => Promise<void>
  forgotPassword: (email: string) => Promise<MessageResponse>
  resetPassword: (token: string, password: string) => Promise<MessageResponse>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
    const { data: session, status } = useSession()

  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      try {
        const token = authService.getToken()
        if (token) {
          const response = await authService.getCurrentUser()
          setUser(response.user)
        }
      } catch {
        authService.clearAuth()
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [])

  // Sync NextAuth session with our auth context
  useEffect(() => {
    if (status === 'loading') return

    if (session?.user) {
      // User is signed in with NextAuth (Google OAuth)
      const nextAuthUser: User = {
        id: session.user.id!,
        name: session.user.name!,
        email: session.user.email!,
        emailVerified: true, // OAuth users are automatically verified
        role: 'USER',
      }
      setUser(nextAuthUser)
    } else if (status === 'unauthenticated' && !authService.getToken()) {
      // User is not signed in with either method
      setUser(null)
    }
  }, [session, status])
  
  // Login and register functions
  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await authService.login({ email, password })
      setUser(response.user)
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (data: RegisterData) => {
    setIsLoading(true)
    try {
      const response = await authService.register(data)
      setUser(response.user)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  const verifyEmail = async (token: string) => {
    setIsLoading(true)
    try {
      const response = await authService.verifyEmail({ token })
      setUser(response.user)
    } finally {
      setIsLoading(false)
    }
  }

  const forgotPassword = async (email: string) => {
    return authService.forgotPassword({ email })
  }

  const resetPassword = async (token: string, password: string) => {
    return authService.resetPassword({ token, password })
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading: isLoading || status === 'loading',
      login,
      register,
      logout,
      verifyEmail,
      forgotPassword,
      resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
