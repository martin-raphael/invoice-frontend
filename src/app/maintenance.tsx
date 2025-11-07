// app/maintenance.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Wrench, Clock, Mail } from 'lucide-react'

export default function Maintenance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Maintenance Icon */}
        <div className="mb-6">
          <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto">
            <Wrench className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Under Maintenance
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              We're currently performing scheduled maintenance. We'll be back online shortly. Thank you for your patience.
            </p>
          </div>

          {/* Maintenance Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
                <Clock className="h-4 w-4" />
                <span>Estimated downtime: 30 minutes</span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-500">
                <p>We're working hard to improve your experience.</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => window.location.reload()} className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Check Again
            </Button>
            <Button variant="outline" asChild>
              <Link href="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home Page
              </Link>
            </Button>
          </div>

          {/* Contact Info */}
          <div className="text-xs text-gray-500 dark:text-gray-500">
            <p className="flex items-center justify-center gap-1">
              <Mail className="h-3 w-3" />
              Need help?{' '}
              <Link href="mailto:support@invoiceflow.com" className="text-blue-600 dark:text-blue-400 hover:underline">
                Contact Us
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}