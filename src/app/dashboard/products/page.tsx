// app/dashboard/products/page.tsx
import { ProductList } from '@/components/products/ProductList'
import { ProductStats } from '@/components/products/ProductStats'

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Products</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your products and services for invoices and quotations
        </p>
      </div>

      <ProductStats />
      <ProductList />
    </div>
  )
}