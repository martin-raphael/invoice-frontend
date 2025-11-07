import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { CheckCircle, Clock, AlertCircle, DollarSign } from 'lucide-react'

const activities = [
  {
    id: 1,
    type: 'payment',
    description: 'Payment received from Acme Corp',
    amount: '$2,500.00',
    time: '2 hours ago',
    status: 'completed',
    icon: CheckCircle,
    color: 'text-green-500',
  },
  {
    id: 2,
    type: 'invoice',
    description: 'Invoice sent to Tech Solutions',
    amount: '$1,800.00',
    time: '5 hours ago',
    status: 'sent',
    icon: Clock,
    color: 'text-blue-500',
  },
  {
    id: 3,
    type: 'overdue',
    description: 'Overdue invoice for Startup Innovations',
    amount: '$3,200.00',
    time: '1 day ago',
    status: 'overdue',
    icon: AlertCircle,
    color: 'text-red-500',
  },
  {
    id: 4,
    type: 'payment',
    description: 'Payment processed for Web Services Inc.',
    amount: '$4,500.00',
    time: '2 days ago',
    status: 'completed',
    icon: DollarSign,
    color: 'text-green-500',
  },
]

export function RecentActivity() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Recent Activity
        </h3>
        <button className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
          View all
        </button>
      </div>
      
      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon
          
          return (
            <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200">
              <div className={`p-2 rounded-full bg-gray-100 dark:bg-gray-700`}>
                <Icon className={`h-5 w-5 ${activity.color}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {activity.description}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {activity.time}
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {activity.amount}
                </p>
                <span className={cn(
                  "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                  activity.status === 'completed' && "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
                  activity.status === 'sent' && "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
                  activity.status === 'overdue' && "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                )}>
                  {activity.status}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}