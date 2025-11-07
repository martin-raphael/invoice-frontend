'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FileText, Users, CreditCard, Send } from 'lucide-react'

const actions = [
  {
    name: 'Create Invoice',
    description: 'Create a new invoice for your client',
    icon: FileText,
    color: 'bg-blue-500',
    href: '/dashboard/invoices',
  },
  {
    name: 'Add Client',
    description: 'Add a new client to your database',
    icon: Users,
    color: 'bg-green-500',
    href: '/dashboard/clients/',
  },
  {
    name: 'Record Payment',
    description: 'Record a payment received',
    icon: CreditCard,
    color: 'bg-purple-500',
    href: '/dashboard/payments/',
  },
  {
    name: 'Send Quote',
    description: 'Create and send a quotation',
    icon: Send,
    color: 'bg-orange-500',
    href: '/dashboard/quotations/',
  },
]

export function QuickActions() {
  const router = useRouter()

  const handleActionClick = (href: string) => {
    router.push(href)
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Quick Actions
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <Link
              key={action.name}
              href={action.href}
              className="block w-full"
            >
              <Button
                variant="outline"
                className="h-auto p-4 justify-start text-left hover:bg-gray-50 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700 w-full"
                onClick={(e) => {
                  e.preventDefault()
                  handleActionClick(action.href)
                }}
              >
                <div className={`p-2 rounded-lg ${action.color} mr-3`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {action.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {action.description}
                  </p>
                </div>
              </Button>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
