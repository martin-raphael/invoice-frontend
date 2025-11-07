// components/ui/simple-sheet.tsx
'use client'

import { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SimpleSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  side?: 'left' | 'right'
  className?: string
}

export function SimpleSheet({ 
  open, 
  onOpenChange, 
  children, 
  side = 'right',
  className = '' 
}: SimpleSheetProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex">
      <div 
        className={`absolute inset-y-0 ${side === 'right' ? 'right-0' : 'left-0'} w-full max-w-md bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out ${className}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="p-2"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}