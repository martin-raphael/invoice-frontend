'use client'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const revenueData = [
  { month: 'Jan', revenue: 4000, invoices: 24 },
  { month: 'Feb', revenue: 3000, invoices: 18 },
  { month: 'Mar', revenue: 5000, invoices: 30 },
  { month: 'Apr', revenue: 4500, invoices: 27 },
  { month: 'May', revenue: 6000, invoices: 35 },
  { month: 'Jun', revenue: 5500, invoices: 32 },
  { month: 'Jul', revenue: 7000, invoices: 40 },
]

export function RevenueChart() {
  const [timeRange, setTimeRange] = useState('6m')

  const maxRevenue = Math.max(...revenueData.map(d => d.revenue))

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Revenue Overview
        </h3>
        <div className="flex space-x-2">
          {['1m', '6m', '1y', 'All'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "px-3 py-1 text-sm rounded-lg transition-colors duration-200",
                timeRange === range
                  ? "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {/* Chart bars */}
        <div className="flex items-end justify-between h-48">
          {revenueData.map((data, index) => (
            <div key={data.month} className="flex flex-col items-center flex-1">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                {data.month}
              </div>
              <div className="relative w-full flex justify-center">
                <div
                  className="w-3/4 bg-primary-500 rounded-t-lg transition-all duration-300 hover:bg-primary-600"
                  style={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                ${data.revenue.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-primary-500 rounded" />
            <span className="text-gray-600 dark:text-gray-400">Revenue</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded" />
            <span className="text-gray-600 dark:text-gray-400">Invoices</span>
          </div>
        </div>
      </div>
    </Card>
  )
}