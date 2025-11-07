'use client'

import { useState, useEffect } from 'react'
import { Invoice } from '@/types/invoice'
import { invoiceService } from '@/services/invoice.service'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { InvoiceStatusFilter } from '@/components/invoices/invoice-status-filter'
import { 
  FileText, 
  Eye, 
  Edit, 
  Trash2, 
  Send, 
  Download,
  MoreVertical,
  Plus,
  Search,
  Filter,
  CheckCircle,
  ChevronDown
} from 'lucide-react'

interface InvoiceListProps {
  onCreateInvoice: () => void
  onViewInvoice: (invoice: Invoice) => void
  onEditInvoice: (invoice: Invoice) => void
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  sent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  viewed: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  partial: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  overdue: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  refunded: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
}

export function InvoiceList({ onCreateInvoice, onViewInvoice, onEditInvoice }: InvoiceListProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showStatusFilter, setShowStatusFilter] = useState(false)

  useEffect(() => {
    loadInvoices()
  }, [])

  const loadInvoices = async () => {
    try {
      const response = await invoiceService.getInvoices()
      setInvoices(response.invoices)
    } catch (error) {
      console.error('Failed to load invoices:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate status counts
  const statusCounts = {
    all: invoices.length,
    draft: invoices.filter(inv => inv.status === 'draft').length,
    sent: invoices.filter(inv => inv.status === 'sent').length,
    viewed: invoices.filter(inv => inv.status === 'viewed').length,
    partial: invoices.filter(inv => inv.status === 'partial').length,
    paid: invoices.filter(inv => inv.status === 'paid').length,
    overdue: invoices.filter(inv => inv.status === 'overdue').length,
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    return (
      <Badge className={statusColors[status as keyof typeof statusColors]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  const handleDeleteInvoice = async (invoice: Invoice) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}?`)) {
      return
    }

    try {
      await invoiceService.deleteInvoice(invoice.id)
      setInvoices(invoices.filter(i => i.id !== invoice.id))
    } catch (error) {
      console.error('Failed to delete invoice:', error)
      alert('Failed to delete invoice. Please try again.')
    }
  }

  const handleSendInvoice = async (invoice: Invoice) => {
    try {
      await invoiceService.sendInvoice(invoice.id)
      loadInvoices() // Refresh to update status
      alert('Invoice sent successfully!')
    } catch (error) {
      console.error('Failed to send invoice:', error)
      alert('Failed to send invoice. Please try again.')
    }
  }

  const handleMarkAsPaid = async (invoice: Invoice) => {
    try {
      await invoiceService.markAsPaid(invoice.id)
      loadInvoices() // Refresh to update status
      alert('Invoice marked as paid!')
    } catch (error) {
      console.error('Failed to mark invoice as paid:', error)
      alert('Failed to mark invoice as paid. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your invoices and payments
          </p>
        </div>
        <Button 
          className="flex items-center space-x-2"
          onClick={onCreateInvoice}
        >
          <Plus className="h-4 w-4" />
          <span>New Invoice</span>
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Card 
            key={status}
            className={`p-4 text-center cursor-pointer transition-all duration-200 hover:shadow-md ${
              statusFilter === status 
                ? 'bg-primary-50 border-primary-200 dark:bg-primary-900/20 dark:border-primary-800' 
                : ''
            }`}
            onClick={() => setStatusFilter(status)}
          >
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {count}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
              {status === 'all' ? 'Total' : status}
            </div>
          </Card>
        ))}
      </div>

      {/* Search and Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices or clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Filter Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowStatusFilter(!showStatusFilter)}
            className="flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Status</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${showStatusFilter ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {/* Advanced Status Filter */}
        {showStatusFilter && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <InvoiceStatusFilter
              selectedStatus={statusFilter}
              onStatusChange={setStatusFilter}
              statusCounts={statusCounts}
            />
          </div>
        )}
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredInvoices.length} of {invoices.length} invoices
          {statusFilter !== 'all' && (
            <span> • Filtered by: <strong className="capitalize">{statusFilter}</strong></span>
          )}
          {searchTerm && (
            <span> • Searching: <strong>"{searchTerm}"</strong></span>
          )}
        </div>
        
        {/* Export Options */}
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Invoices Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Invoice</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Client</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Amount</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Due Date</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Status</th>
                <th className="text-right py-4 px-6 text-sm font-medium text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200">
                  <td className="py-4 px-6">
                    <div>
                      <div 
                        className="font-medium text-gray-900 dark:text-white cursor-pointer hover:text-primary-600"
                        onClick={() => onViewInvoice(invoice)}
                      >
                        {invoice.invoiceNumber}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(invoice.issueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {invoice.client.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {invoice.client.companyName}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(invoice.grandTotal, invoice.currency)}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Balance: {formatCurrency(invoice.balanceDue, invoice.currency)}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className={`text-sm ${
                      new Date(invoice.dueDate) < new Date() && invoice.status !== 'paid' 
                        ? 'text-red-600 dark:text-red-400 font-medium' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {new Date(invoice.dueDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {getStatusBadge(invoice.status)}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex justify-end space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => onViewInvoice(invoice)}
                        title="View Invoice"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => onEditInvoice(invoice)}
                        title="Edit Invoice"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      
                      {/* Status-specific actions */}
                      {invoice.status === 'draft' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleSendInvoice(invoice)}
                          title="Send Invoice"
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleMarkAsPaid(invoice)}
                          title="Mark as Paid"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteInvoice(invoice)}
                        title="Delete Invoice"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No invoices found</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {invoices.length === 0 ? 'Get started by creating your first invoice.' : 'Try adjusting your search or filter.'}
            </p>
            <Button 
              className="mt-4"
              onClick={onCreateInvoice}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Invoice
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}