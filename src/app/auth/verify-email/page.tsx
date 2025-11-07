'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { CheckCircle, XCircle, Mail } from 'lucide-react'

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  
  const { verifyEmail } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setStatus('error')
        setMessage('Verification token is missing')
        return
      }

      try {
        await verifyEmail(token)
        setStatus('success')
        setMessage('Email verified successfully! Redirecting to dashboard...')
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      } catch (error: any) {
        setStatus('error')
        setMessage(error.message || 'Failed to verify email. The token may be invalid or expired.')
      }
    }

    verifyToken()
  }, [token, verifyEmail, router])

  const getStatusContent = () => {
    switch (status) {
      case 'loading':
        return {
          icon: <Mail className="h-12 w-12 text-primary-600 dark:text-primary-400" />,
          title: 'Verifying Email',
          description: 'Please wait while we verify your email address...',
          color: 'text-primary-600 dark:text-primary-400',
        }
      case 'success':
        return {
          icon: <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />,
          title: 'Email Verified!',
          description: message,
          color: 'text-green-600 dark:text-green-400',
        }
      case 'error':
        return {
          icon: <XCircle className="h-12 w-12 text-red-600 dark:text-red-400" />,
          title: 'Verification Failed',
          description: message,
          color: 'text-red-600 dark:text-red-400',
        }
    }
  }

  const content = getStatusContent()

  return (
    <Card className="w-full max-w-md p-8">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          {content.icon}
        </div>
        
        <h1 className={`text-2xl font-bold mb-2 ${content.color}`}>
          {content.title}
        </h1>
        
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {content.description}
        </p>

        {status === 'error' && (
          <div className="space-y-3">
            <Button
              onClick={() => router.push('/auth/login')}
              className="w-full"
            >
              Go to Login
            </Button>
            <Button
              onClick={() => router.push('/auth/register')}
              variant="outline"
              className="w-full"
            >
              Create New Account
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}