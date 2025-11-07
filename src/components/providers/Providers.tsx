// src/components/providers/Providers.tsx 👈 The 'use client' directive is key!
'use client'

import React from 'react'
import { SessionProvider } from 'next-auth/react'
import { ThemeProvider } from '@/lib/theme-provider'
import { AuthProvider } from '@/contexts/auth-context'

// This component will ONLY be rendered on the client, allowing it to use Context and Hooks.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <AuthProvider>
          {children}
        </AuthProvider>
      </ThemeProvider>
    </SessionProvider>
  )
}