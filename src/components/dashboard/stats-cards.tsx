import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, DollarSign, FileText, Users, CreditCard } from 'lucide-react'

const stats = [
  {
    name: 'Total Revenue',
    value: '$45,231.89',
    change: '+12.5%',
    changeType: 'positive',
    icon: DollarSign,
  },
  {
    name: 'Invoices',
    value: '1,234',
    change: '+8.2%',
    changeType: 'positive',
    icon: FileText,
  },
  {
    name: 'Clients',
    value: '89',
    change: '+3.1%',
    changeType: 'positive',
    icon: Users,
  },
  {
    name: 'Pending Payments',
    value: '$12,567',
    change: '-2.4%',
    changeType: 'negative',
    icon: CreditCard,
  },
]

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        const ChangeIcon = stat.changeType === 'positive' ? TrendingUp : TrendingDown
        
        return (
          <Card key={stat.name} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {stat.value}
                </p>
                <div className={cn(
                  "flex items-center mt-2 text-sm",
                  stat.changeType === 'positive' 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                )}>
                  <ChangeIcon className="h-4 w-4 mr-1" />
                  <span>{stat.change} from last month</span>
                </div>
              </div>
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <Icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}