// app/dashboard/clients/page.tsx
import { ClientList } from '@/components/clients/ClientList'
import { AddClientButton } from '@/components/clients/AddClientButton'

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clients</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your clients and their information
          </p>
        </div>
        <AddClientButton />
      </div>
      <ClientList />
    </div>
  )
}