// app/forbidden.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Shield, ArrowLeft, LogIn } from 'lucide-react'

export default function Forbidden() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Shield Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto">
            <Shield className="h-10 w-10 text-purple-600 dark:text-purple-400" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Access Denied
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              You don't have permission to access this page. Please check your credentials or contact your administrator.
            </p>
          </div>

          {/* Permission Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <p>This could be because:</p>
              <ul className="list-disc list-inside text-left space-y-1">
                <li>Your account doesn't have the required permissions</li>
                <li>You're trying to access a restricted resource</li>
                <li>Your session may have expired</li>
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/dashboard" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/auth/login" className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign In Again
              </Link>
            </Button>
          </div>

          {/* Help Text */}
          <div className="text-xs text-gray-500 dark:text-gray-500">
            <p>If you believe this is a mistake, contact your system administrator.</p>
          </div>
        </div>
      </div>
    </div>
  )
}