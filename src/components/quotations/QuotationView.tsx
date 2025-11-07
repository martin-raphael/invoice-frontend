// app/dashboard/quotations/components/QuotationView.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, Mail, FileText, Printer, Copy, Check } from 'lucide-react'
import { apiClient, ApiError } from '@/lib/api-client'

interface QuotationViewProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quotationId: string | null
}

interface QuotationItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  taxRate: number
  discount: number
}

interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  companyName: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  postalCode: string | null
  taxId: string | null
}

interface User {
  id: string
  name: string | null
  email: string
  companyName: string | null
  phone: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  postalCode: string | null
  taxId: string | null
  website: string | null
}

interface Quotation {
  id: string
  quotationNumber: string
  status: string
  issueDate: string
  expiryDate: string
  currency: string
  taxRate: number
  discount: number
  notes: string | null
  terms: string | null
  createdAt: string
  updatedAt: string
  client: Client
  user: User
  items: QuotationItem[]
  totals: {
    subtotal: number
    totalTax: number
    totalDiscount: number
    total: number
  }
}

interface QuotationResponse {
  success: boolean
  data: Quotation
}

interface ConvertToInvoiceResponse {
  success: boolean
  message: string
  data: {
    invoice: any
    quotation: Quotation
  }
}

export function QuotationView({ open, onOpenChange, quotationId }: QuotationViewProps) {
  const router = useRouter()
  const [quotation, setQuotation] = useState<Quotation | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [converting, setConverting] = useState(false)

  useEffect(() => {
    if (open && quotationId) {
      fetchQuotation()
    } else {
      // Reset state when dialog closes
      setQuotation(null)
      setError(null)
    }
  }, [open, quotationId])

  const fetchQuotation = async () => {
    if (!quotationId) return

    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<QuotationResponse>(`/quotations/${quotationId}`)
      console.log('Quotation response:', response)
      
      if (response.success && response.data) {
        setQuotation(response.data)
      } else {
        throw new Error(response.message || 'Failed to fetch quotation')
      }
    } catch (error: any) {
      console.error('Error fetching quotation:', error)
      let errorMessage = 'Failed to fetch quotation'
      if (error.details && Array.isArray(error.details) && error.details.length > 0) {
        errorMessage = error.details.map((d: any) => d.msg).join(', ')
      } else if (error.message) {
        errorMessage = error.message
      }
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      DRAFT: 'bg-gray-100 text-gray-800 border-gray-300',
      SENT: 'bg-blue-100 text-blue-800 border-blue-300',
      VIEWED: 'bg-purple-100 text-purple-800 border-purple-300',
      ACCEPTED: 'bg-green-100 text-green-800 border-green-300',
      DECLINED: 'bg-red-100 text-red-800 border-red-300',
      EXPIRED: 'bg-orange-100 text-orange-800 border-orange-300',
      CONVERTED: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      CANCELLED: 'bg-gray-100 text-gray-800 border-gray-300',
    }
    return colors[status as keyof typeof colors] || colors.DRAFT
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: quotation?.currency || 'USD',
    }).format(amount)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleCopyLink = async () => {
    if (!quotation) return
    
    try {
      const url = `${window.location.origin}/quotations/${quotation.id}`
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy link:', error)
    }
  }

  const handleSendEmail = () => {
    if (!quotation) return
    
    const subject = `Quotation ${quotation.quotationNumber}`
    const body = `Dear ${quotation.client.name},\n\nPlease find your quotation attached.\n\nBest regards,\n${quotation.user.companyName || quotation.user.name}`
    
    window.open(`mailto:${quotation.client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
  }

  const handleConvertToInvoice = async () => {
    if (!quotation) return

    try {
      setConverting(true)
      console.log('Converting quotation to invoice:', quotation.id)
      
      const response = await apiClient.post<ConvertToInvoiceResponse>(
        `/quotations/${quotation.id}/convert-to-invoice`
      )
      
      console.log('Conversion response:', response)
      
      if (response.success) {
        alert('Quotation converted to invoice successfully!')
        router.refresh()
        onOpenChange(false)
      } else {
        throw new Error(response.message || 'Failed to convert quotation')
      }
    } catch (error: any) {
      console.error('Error converting quotation:', error)
      let errorMessage = 'Failed to convert quotation to invoice'
      if (error.details && Array.isArray(error.details) && error.details.length > 0) {
        errorMessage = error.details.map((d: any) => d.msg).join(', ')
      } else if (error.message) {
        errorMessage = error.message
      }
      alert(errorMessage)
    } finally {
      setConverting(false)
    }
  }

  const calculateItemTotal = (item: QuotationItem) => {
    const itemTotal = item.quantity * item.unitPrice
    const discountAmount = (itemTotal * item.discount) / 100
    const subtotal = itemTotal - discountAmount
    const taxAmount = (subtotal * item.taxRate) / 100
    return subtotal + taxAmount
  }

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (error) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <Button onClick={fetchQuotation} variant="outline" className="mt-2">
              Try Again
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!quotation) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto print:max-w-none print:shadow-none print:border-0">
        <DialogHeader className="print:hidden">
          <DialogTitle className="flex items-center justify-between">
            <span>Quotation {quotation.quotationNumber}</span>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className={getStatusColor(quotation.status)}>
                {quotation.status}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Quotation Document */}
        <div className="bg-white p-8 border rounded-lg print:border-0 print:shadow-none">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">QUOTATION</h1>
              <p className="text-gray-600">#{quotation.quotationNumber}</p>
            </div>
            <div className="text-right">
              <h3 className="font-semibold text-left text-gray-900 mb-2">From:</h3>
              {quotation.user.companyName && (
                <h2 className="text-lg text-gray-600 font-semibold">{quotation.user.companyName}</h2>
              )}
              <p className="text-gray-600">{quotation.user.name || 'N/A'}</p>
              {quotation.user.address && <p className="text-gray-600">{quotation.user.address}</p>}
              {(quotation.user.city || quotation.user.state || quotation.user.postalCode) && (
                <p className="text-gray-600">
                  {[quotation.user.city, quotation.user.state, quotation.user.postalCode].filter(Boolean).join(', ')}
                </p>
              )}
              {quotation.user.country && <p className="text-gray-600">{quotation.user.country}</p>}
              {quotation.user.phone && <p className="text-gray-600">{quotation.user.phone}</p>}
              {quotation.user.email && <p className="text-gray-600">{quotation.user.email}</p>}
              {quotation.user.website && <p className="text-gray-600">{quotation.user.website}</p>}
            </div>
          </div>

          {/* Client and Quotation Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Bill To:</h3>
              <p className="text-gray-900 font-medium">{quotation.client.name}</p>
              {quotation.client.companyName && (
                <p className="text-gray-600">{quotation.client.companyName}</p>
              )}
              {quotation.client.address && <p className="text-gray-600">{quotation.client.address}</p>}
              {(quotation.client.city || quotation.client.state || quotation.client.postalCode) && (
                <p className="text-gray-600">
                  {[quotation.client.city, quotation.client.state, quotation.client.postalCode].filter(Boolean).join(', ')}
                </p>
              )}
              {quotation.client.country && <p className="text-gray-600">{quotation.client.country}</p>}
              {quotation.client.phone && <p className="text-gray-600">{quotation.client.phone}</p>}
              {quotation.client.email && <p className="text-gray-600">{quotation.client.email}</p>}
            </div>
            <div className="text-right">
              <div className="space-y-2 text-gray-900">
                <div className="flex justify-between">
                  <span className="text-gray-600">Issue Date:</span>
                  <span className="font-medium">{new Date(quotation.issueDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Expiry Date:</span>
                  <span className="font-medium">{new Date(quotation.expiryDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <Badge variant="outline" className={getStatusColor(quotation.status)}>
                    {quotation.status}
                  </Badge>
                </div>
                {quotation.client.taxId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ID:</span>
                    <span className="font-medium">{quotation.client.taxId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Description</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Quantity</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Unit Price</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Discount</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Tax</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900">Amount</th>
                </tr>
              </thead>
              <tbody>
                {quotation.items.map((item, index) => (
                  <tr key={item.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{item.description}</div>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">{item.quantity}</td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {item.discount > 0 ? `${item.discount}%` : '-'}
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">
                      {item.taxRate > 0 ? `${item.taxRate}%` : '-'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-gray-900">
                      {formatCurrency(calculateItemTotal(item))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-2 text-gray-900">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(quotation.totals.subtotal)}</span>
              </div>
              {quotation.totals.totalDiscount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-medium text-red-600">
                    -{formatCurrency(quotation.totals.totalDiscount)}
                  </span>
                </div>
              )}
              {quotation.totals.totalTax > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span className="font-medium">{formatCurrency(quotation.totals.totalTax)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="font-semibold text-gray-900">Total:</span>
                <span className="font-bold text-lg text-gray-900">
                  {formatCurrency(quotation.totals.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes and Terms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            {quotation.notes && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                <p className="text-gray-600 whitespace-pre-wrap">{quotation.notes}</p>
              </div>
            )}
            {quotation.terms && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Terms & Conditions</h4>
                <p className="text-gray-600 whitespace-pre-wrap">{quotation.terms}</p>
              </div>
            )}
          </div>

          {/* Validity Period */}
          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm text-center">
              This quotation is valid until {new Date(quotation.expiryDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t print:hidden">
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleCopyLink}>
              {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
            {quotation.client.email && (
              <Button variant="outline" size="sm" onClick={handleSendEmail}>
                <Mail className="h-4 w-4 mr-1" />
                Send Email
              </Button>
            )}
          </div>
          <div className="flex space-x-2">
            {quotation.status !== 'CONVERTED' && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleConvertToInvoice}
                disabled={converting}
              >
                <FileText className="h-4 w-4 mr-1" />
                {converting ? 'Converting...' : 'Convert to Invoice'}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-1" />
              Print
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Download className="h-4 w-4 mr-1" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}