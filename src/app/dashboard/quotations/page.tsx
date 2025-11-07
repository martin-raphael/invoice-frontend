// app/dashboard/quotations/page.tsx
import { QuotationList } from '@/components/quotations/QuotationList'
import { AddQuotationButton } from '@/components/quotations/AddQuotationButton'

export default function QuotationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quotations</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your quotations and proposals
          </p>
        </div>
        <AddQuotationButton />
      </div>
      <QuotationList />
    </div>
  )
}