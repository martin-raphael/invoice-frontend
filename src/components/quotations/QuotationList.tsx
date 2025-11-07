// app/dashboard/quotations/components/QuotationList.tsx (Updated)
'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MoreHorizontal, Search, Edit, Trash2, FileText, Eye } from 'lucide-react'
import { apiClient, ApiError } from '@/lib/api-client'
import { QuotationView } from './QuotationView'
import { EditQuotationForm } from './EditQuotationForm'

interface Quotation {
  id: string
  quotationNumber: string
  status: string
  issueDate: string
  expiryDate: string
  currency: string
  totals: {
    subtotal: number
    totalTax: number
    totalDiscount: number
    total: number
  }
  client: {
    id: string
    name: string
    companyName: string | null
  }
  createdAt: string
}

interface QuotationsResponse {
  success: boolean
  data: Quotation[]
  pagination: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

interface StatusUpdateResponse {
  success: boolean
  message: string
  data: any
}

interface ConvertToInvoiceResponse {
  success: boolean
  message: string
  data: {
    invoice: any
    quotation: Quotation
  }
}

export function QuotationList() {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [viewQuotationId, setViewQuotationId] = useState<string | null>(null)
  const [editQuotationId, setEditQuotationId] = useState<string | null>(null)

  useEffect(() => {
    fetchQuotations()
  }, [])

  const fetchQuotations = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<QuotationsResponse>('/quotations')
      if (response.success) {
        setQuotations(response.data)
      } else {
        throw new Error('Failed to fetch quotations')
      }
    } catch (error: any) {
      console.error('Error fetching quotations:', error)
      setError(error.message || 'Failed to fetch quotations')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteQuotation = async (quotationId: string) => {
    if (!confirm('Are you sure you want to delete this quotation?')) {
      return
    }

    try {
      const response = await apiClient.delete(`/quotations/${quotationId}`)
      if (response.success) {
        fetchQuotations()
      } else {
        throw new Error(response.message || 'Failed to delete quotation')
      }
    } catch (error: any) {
      console.error('Error deleting quotation:', error)
      alert(error.message || 'Failed to delete quotation')
    }
  }

  const handleStatusUpdate = async (quotationId: string, newStatus: string) => {
    try {
      const response = await apiClient.patch<StatusUpdateResponse>(
        `/quotations/${quotationId}/status`, 
        { status: newStatus }
      )
      if (response.success) {
        fetchQuotations()
      } else {
        throw new Error(response.message || 'Failed to update quotation status')
      }
    } catch (error: any) {
      console.error('Error updating quotation status:', error)
      alert(error.message || 'Failed to update quotation status')
    }
  }

  const handleConvertToInvoice = async (quotationId: string) => {
    try {
      console.log('Converting quotation to invoice:', quotationId)
      const response = await apiClient.post<ConvertToInvoiceResponse>(
        `/quotations/${quotationId}/convert-to-invoice`
      )
      
      console.log('Conversion response:', response)
      
      if (response.success) {
        alert('Quotation converted to invoice successfully!')
        fetchQuotations()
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
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      DRAFT: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
      SENT: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      VIEWED: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      ACCEPTED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      DECLINED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      EXPIRED: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      CONVERTED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      CANCELLED: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    }
    return colors[status as keyof typeof colors] || colors.DRAFT
  }

  const filteredQuotations = quotations.filter(quotation =>
    quotation.quotationNumber.toLowerCase().includes(search.toLowerCase()) ||
    quotation.client.name.toLowerCase().includes(search.toLowerCase()) ||
    quotation.client.companyName?.toLowerCase().includes(search.toLowerCase())
  ).filter(quotation =>
    !statusFilter || quotation.status === statusFilter
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <Button 
          onClick={fetchQuotations} 
          variant="outline" 
          className="mt-2"
        >
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search quotations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
  <SelectTrigger className="w-40">
    <SelectValue placeholder="All Status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="DRAFT">Draft</SelectItem>
    <SelectItem value="SENT">Sent</SelectItem>
    <SelectItem value="VIEWED">Viewed</SelectItem>
    <SelectItem value="ACCEPTED">Accepted</SelectItem>
    <SelectItem value="DECLINED">Declined</SelectItem>
    <SelectItem value="EXPIRED">Expired</SelectItem>
    <SelectItem value="CONVERTED">Converted</SelectItem>
    <SelectItem value="CANCELLED">Cancelled</SelectItem>
  </SelectContent>
</Select>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quotation #</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuotations.map((quotation) => (
              <TableRow key={quotation.id}>
                <TableCell className="font-medium">{quotation.quotationNumber}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{quotation.client.name}</div>
                    {quotation.client.companyName && (
                      <div className="text-sm text-gray-500">{quotation.client.companyName}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>{new Date(quotation.issueDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(quotation.expiryDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(quotation.status)}`}>
                    {quotation.status}
                  </span>
                </TableCell>
                <TableCell>
                  {quotation.currency} {quotation.totals.total.toFixed(2)}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setViewQuotationId(quotation.id)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </DropdownMenuItem>
                      {quotation.status !== 'CONVERTED' && (
                        <DropdownMenuItem onClick={() => setEditQuotationId(quotation.id)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                      )}
                      {quotation.status !== 'CONVERTED' && (
                        <DropdownMenuItem onClick={() => handleConvertToInvoice(quotation.id)}>
                          <FileText className="h-4 w-4 mr-2" />
                          Convert to Invoice
                        </DropdownMenuItem>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                            <span className="flex items-center">
                              <Edit className="h-4 w-4 mr-2" />
                              Update Status
                            </span>
                          </DropdownMenuItem>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right">
                          {['DRAFT', 'SENT', 'VIEWED', 'ACCEPTED', 'DECLINED', 'CANCELLED'].map((status) => (
                            <DropdownMenuItem 
                              key={status}
                              onClick={() => handleStatusUpdate(quotation.id, status)}
                            >
                              {status}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={() => handleDeleteQuotation(quotation.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredQuotations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {quotations.length === 0 ? 'No quotations found. Create your first quotation!' : 'No quotations match your search.'}
          </div>
        )}
      </div>

      {/* Quotation View Dialog */}
      <QuotationView
        open={!!viewQuotationId}
        onOpenChange={(open) => !open && setViewQuotationId(null)}
        quotationId={viewQuotationId}
      />

      {/* Edit Quotation Dialog */}
      <EditQuotationForm
        open={!!editQuotationId}
        onOpenChange={(open) => !open && setEditQuotationId(null)}
        quotationId={editQuotationId}
      />
    </div>
  )
}