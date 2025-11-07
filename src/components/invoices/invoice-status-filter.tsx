'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Filter, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface StatusFilterOption {
  value: string
  label: string
  count: number
  color: string
}

interface InvoiceStatusFilterProps {
  selectedStatus: string
  onStatusChange: (status: string) => void
  statusCounts: {
    all: number
    draft: number
    sent: number
    viewed: number
    partial: number
    paid: number
    overdue: number
  }
  className?: string
}

const statusOptions: Omit<StatusFilterOption, 'count'>[] = [
  { value: 'all', label: 'All Invoices', color: 'bg-gray-500' },
  { value: 'draft', label: 'Draft', color: 'bg-gray-500' },
  { value: 'sent', label: 'Sent', color: 'bg-blue-500' },
  { value: 'viewed', label: 'Viewed', color: 'bg-purple-500' },
  { value: 'partial', label: 'Partial', color: 'bg-yellow-500' },
  { value: 'paid', label: 'Paid', color: 'bg-green-500' },
  { value: 'overdue', label: 'Overdue', color: 'bg-red-500' },
]

export function InvoiceStatusFilter({ 
  selectedStatus, 
  onStatusChange, 
  statusCounts,
  className 
}: InvoiceStatusFilterProps) {
  const optionsWithCounts: StatusFilterOption[] = statusOptions.map(option => ({
    ...option,
    count: statusCounts[option.value as keyof typeof statusCounts] || 0
  }))

  const clearFilter = () => {
    onStatusChange('all')
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Filter by Status
          </span>
        </div>
        {selectedStatus !== 'all' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilter}
            className="h-6 px-2 text-xs text-gray-500 hover:text-gray-700"
          >
            <X className="h-3 w-3 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Status Filter Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {optionsWithCounts.map((option) => (
          <button
            key={option.value}
            onClick={() => onStatusChange(option.value)}
            className={cn(
              'flex flex-col items-center p-3 rounded-lg border transition-all duration-200 hover:shadow-md',
              selectedStatus === option.value
                ? 'bg-primary-50 border-primary-200 dark:bg-primary-900/20 dark:border-primary-800'
                : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            )}
          >
            {/* Status Indicator */}
            <div className={cn(
              'w-3 h-3 rounded-full mb-2',
              option.color
            )} />
            
            {/* Status Label */}
            <span className={cn(
              'text-sm font-medium mb-1',
              selectedStatus === option.value
                ? 'text-primary-700 dark:text-primary-300'
                : 'text-gray-700 dark:text-gray-300'
            )}>
              {option.label}
            </span>
            
            {/* Count */}
            <Badge 
              variant={selectedStatus === option.value ? "default" : "secondary"}
              className={cn(
                'text-xs',
                selectedStatus === option.value 
                  ? 'bg-primary-100 text-primary-800 dark:bg-primary-800 dark:text-primary-100'
                  : ''
              )}
            >
              {option.count}
            </Badge>
          </button>
        ))}
      </div>

      {/* Selected Status Display */}
      {selectedStatus !== 'all' && (
        <div className="flex items-center space-x-2 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
          <div className={cn(
            'w-2 h-2 rounded-full',
            optionsWithCounts.find(opt => opt.value === selectedStatus)?.color
          )} />
          <span className="text-sm text-primary-700 dark:text-primary-300">
            Showing {optionsWithCounts.find(opt => opt.value === selectedStatus)?.label} invoices
            {' '}({statusCounts[selectedStatus as keyof typeof statusCounts]})
          </span>
        </div>
      )}
    </div>
  )
}