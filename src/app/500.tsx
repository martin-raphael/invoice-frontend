// app/500.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Server, RefreshCw, Mail } from 'lucide-react'

export default function InternalServerError() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Server Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto">
            <Server className="h-10 w-10 text-orange-600 dark:text-orange-400" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              500 - Server Error
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Something went wrong on our servers. We're working to fix the issue. Please try again later.
            </p>
          </div>

          {/* Status Information */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Error Code:</span>
                <span className="font-mono text-gray-700 dark:text-gray-300">500</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Status:</span>
                <span className="text-red-600 dark:text-red-400">Internal Server Error</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => window.location.reload()} className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh Page
            </Button>
            <Button variant="outline" asChild>
              <Link href="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Go Home
              </Link>
            </Button>
          </div>

          {/* Support Contact */}
          <div className="text-xs text-gray-500 dark:text-gray-500">
            <p className="flex items-center justify-center gap-1">
              <Mail className="h-3 w-3" />
              Need immediate help?{' '}
              <Link href="mailto:support@invoiceflow.com" className="text-blue-600 dark:text-blue-400 hover:underline">
                Contact Support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}