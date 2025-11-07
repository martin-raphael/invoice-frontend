// app/not-found.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft, Search, AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 py-8">
      <div className="max-w-lg w-full mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="relative inline-flex items-center justify-center mb-6">
            {/* Background Circle */}
            <div className="absolute w-32 h-32 bg-blue-100/70 dark:bg-blue-900/20 rounded-full"></div>

            {/* Icon Container */}
            <div className="relative bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-center w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full">
                <AlertCircle className="h-8 w-8 text-red-500 dark:text-red-400" />
              </div>
            </div>
          </div>

          {/* Error Code */}
          <div className="mb-4">
            <span className="inline-block px-3 py-1 text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-full border border-red-200 dark:border-red-800">
              Error 404
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight">
            Page Not Found
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            We can't seem to find the page you're looking for.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          {/* Description */}
          <div className="text-center mb-6">
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The page might have been moved, deleted, or you may have entered
              an incorrect URL. Let's get you back on track.
            </p>
          </div>

          {/* Search Suggestion */}
          <div className="flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-6">
            <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
              <Search className="h-5 w-5 text-gray-400" />
              <span className="text-sm font-medium">
                Double-check the URL or try searching
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild>
              <Link href="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
          </div>
        </div>

        {/* Help Text */}
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Need help?{" "}
            <Link
              href="/support"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium underline-offset-4 hover:underline transition-colors"
            >
              Contact support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
