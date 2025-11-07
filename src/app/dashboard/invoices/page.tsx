'use client'

import { useState } from 'react'
import { InvoiceList } from '@/components/invoices/invoice-list'
import { InvoiceForm } from '@/components/invoices/invoice-form'
import { InvoiceView } from '@/components/invoices/invoice-view'
import { Invoice } from '@/types/invoice'

type ViewMode = 'list' | 'create' | 'edit' | 'view'

export default function InvoicesPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  const handleCreateInvoice = () => {
    setSelectedInvoice(null)
    setViewMode('create')
  }

  const handleEditInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setViewMode('edit')
  }

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setViewMode('view')
  }

  const handleSaveInvoice = (invoice: Invoice) => {
    setViewMode('list')
    setSelectedInvoice(null)
    // You can add a success message or refresh logic here
  }

  const handleCancel = () => {
    setViewMode('list')
    setSelectedInvoice(null)
  }

  return (
    <div className="space-y-6">
      {viewMode === 'list' && (
        <InvoiceList 
          onCreateInvoice={handleCreateInvoice}
          onViewInvoice={handleViewInvoice}
          onEditInvoice={handleEditInvoice}
        />
      )}
      {viewMode === 'create' && (
        <InvoiceForm 
          onSave={handleSaveInvoice} 
          onCancel={handleCancel} 
        />
      )}
      {viewMode === 'edit' && selectedInvoice && (
        <InvoiceForm 
          invoice={selectedInvoice} 
          onSave={handleSaveInvoice} 
          onCancel={handleCancel} 
        />
      )}
      {viewMode === 'view' && selectedInvoice && (
        <InvoiceView 
          invoiceId={selectedInvoice.id} 
          onEdit={handleEditInvoice}
          onBack={() => setViewMode('list')}
        />
      )}
    </div>
  )
}