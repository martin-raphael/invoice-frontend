// app/unauthorized.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, LogIn, Lock, ArrowLeft } from 'lucide-react'

export default function Unauthorized() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Lock Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto">
            <Lock className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Authentication Required
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Please sign in to access this page. Your session may have expired or you need to authenticate.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/auth/login" className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Go Home
              </Link>
            </Button>
          </div>

          {/* Additional Options */}
          <div className="space-y-2 text-sm text-gray-500 dark:text-gray-500">
            <p>
              Don't have an account?{' '}
              <Link href="/auth/register" className="text-blue-600 dark:text-blue-400 hover:underline">
                Sign up here
              </Link>
            </p>
            <p>
              Forgot your password?{' '}
              <Link href="/auth/forgot-password" className="text-blue-600 dark:text-blue-400 hover:underline">
                Reset it
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}