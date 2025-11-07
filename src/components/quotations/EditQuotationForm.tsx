// app/dashboard/quotations/components/EditQuotationForm.tsx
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { apiClient, ApiError } from '@/lib/api-client'

interface EditQuotationFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quotationId: string | null
}

interface Client {
  id: string
  name: string
  email: string | null
  companyName: string | null
}

interface QuotationItem {
  id?: string
  description: string
  quantity: number
  unitPrice: number
  taxRate: number
  discount: number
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
  clientId: string
  items: QuotationItem[]
}

interface ClientsResponse {
  success: boolean
  data: Client[]
}

interface QuotationResponse {
  success: boolean
  data: Quotation
}

interface UpdateQuotationResponse {
  success: boolean
  message: string
  data: Quotation
}

export function EditQuotationForm({ open, onOpenChange, quotationId }: EditQuotationFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [formData, setFormData] = useState({
    clientId: '',
    issueDate: '',
    expiryDate: '',
    currency: 'USD',
    taxRate: 0,
    discount: 0,
    notes: '',
    terms: '',
  })
  const [items, setItems] = useState<QuotationItem[]>([])

  useEffect(() => {
    if (open) {
      fetchClients()
      if (quotationId) {
        fetchQuotation()
      }
    } else {
      // Reset form when dialog closes
      resetForm()
    }
  }, [open, quotationId])

  const fetchClients = async () => {
    try {
      const response = await apiClient.get<ClientsResponse>('/clients')
      if (response.success) {
        setClients(response.data)
      } else {
        throw new Error('Failed to fetch clients')
      }
    } catch (error: any) {
      console.error('Error fetching clients:', error)
      setError('Failed to load clients')
    }
  }

  const fetchQuotation = async () => {
    if (!quotationId) return

    try {
      setFetching(true)
      setError(null)
      const response = await apiClient.get<QuotationResponse>(`/quotations/${quotationId}`)
      if (response.success && response.data) {
        const quotation = response.data
        setFormData({
          clientId: quotation.clientId,
          issueDate: new Date(quotation.issueDate).toISOString().split('T')[0],
          expiryDate: new Date(quotation.expiryDate).toISOString().split('T')[0],
          currency: quotation.currency,
          taxRate: quotation.taxRate,
          discount: quotation.discount,
          notes: quotation.notes || '',
          terms: quotation.terms || '',
        })
        setItems(quotation.items.map(item => ({
          id: item.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: item.taxRate,
          discount: item.discount,
        })))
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
      setFetching(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quotationId) return

    setLoading(true)
    setError(null)

    // Validate form
    if (!formData.clientId) {
      setError('Please select a client')
      setLoading(false)
      return
    }

    if (items.some(item => !item.description || item.quantity <= 0 || item.unitPrice < 0)) {
      setError('Please fill all item fields correctly')
      setLoading(false)
      return
    }

    try {
      const response = await apiClient.put<UpdateQuotationResponse>(
        `/quotations/${quotationId}`,
        {
          ...formData,
          items: items.map(item => ({
            description: item.description,
            quantity: parseFloat(item.quantity.toString()),
            unitPrice: parseFloat(item.unitPrice.toString()),
            taxRate: parseFloat(item.taxRate.toString()),
            discount: parseFloat(item.discount.toString()),
          }))
        }
      )
      
      if (response.success) {
        router.refresh()
        onOpenChange(false)
        resetForm()
      } else {
        throw new Error(response.message || 'Failed to update quotation')
      }
    } catch (error: any) {
      console.error('Error updating quotation:', error)
      if (error.details && Array.isArray(error.details)) {
        setError(error.details.map((d: any) => d.msg).join(', '))
      } else {
        setError(error.message || 'Failed to update quotation')
      }
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      clientId: '',
      issueDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      currency: 'USD',
      taxRate: 0,
      discount: 0,
      notes: '',
      terms: '',
    })
    setItems([{ description: '', quantity: 1, unitPrice: 0, taxRate: 0, discount: 0 }])
    setError(null)
  }

  const handleItemChange = (index: number, field: keyof QuotationItem, value: string | number) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0, taxRate: 0, discount: 0 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index)
      setItems(newItems)
    }
  }

  const calculateItemTotal = (item: QuotationItem) => {
    const total = item.quantity * item.unitPrice
    const discountAmount = (total * item.discount) / 100
    const subtotal = total - discountAmount
    const taxAmount = (subtotal * item.taxRate) / 100
    return subtotal + taxAmount
  }

  const calculateGrandTotal = () => {
    const subtotal = items.reduce((sum, item) => {
      const itemTotal = item.quantity * item.unitPrice
      const discountAmount = (itemTotal * item.discount) / 100
      return sum + itemTotal - discountAmount
    }, 0)

    const globalDiscount = (subtotal * formData.discount) / 100
    const finalSubtotal = subtotal - globalDiscount
    const globalTax = (finalSubtotal * formData.taxRate) / 100
    return finalSubtotal + globalTax
  }

  if (fetching) {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Quotation</DialogTitle>
        </DialogHeader>
        
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client and Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clientId">Client *</Label>
              <Select 
                value={formData.clientId} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, clientId: value }))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.companyName ? `${client.companyName} (${client.name})` : client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                  <SelectItem value="KES">KES (KSh)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="issueDate">Issue Date *</Label>
              <Input
                type="date"
                id="issueDate"
                value={formData.issueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, issueDate: e.target.value }))}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiry Date *</Label>
              <Input
                type="date"
                id="expiryDate"
                value={formData.expiryDate}
                onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxRate">Tax Rate (%)</Label>
              <Input
                type="number"
                id="taxRate"
                min="0"
                max="100"
                step="0.01"
                value={formData.taxRate}
                onChange={(e) => setFormData(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount">Discount (%)</Label>
              <Input
                type="number"
                id="discount"
                min="0"
                max="100"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData(prev => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
                disabled={loading}
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem} disabled={loading}>
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-start p-3 border rounded-lg">
                  <div className="col-span-5">
                    <Input
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Price"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      placeholder="Tax %"
                      value={item.taxRate}
                      onChange={(e) => handleItemChange(index, 'taxRate', parseFloat(e.target.value) || 0)}
                      disabled={loading}
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={loading || items.length === 1}
                    >
                      ×
                    </Button>
                  </div>
                  <div className="col-span-12 text-sm text-gray-500">
                    Total: {formData.currency} {calculateItemTotal(item).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes and Terms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional notes for the client..."
                rows={3}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="terms">Terms & Conditions</Label>
              <Textarea
                id="terms"
                value={formData.terms}
                onChange={(e) => setFormData(prev => ({ ...prev, terms: e.target.value }))}
                placeholder="Payment terms, delivery conditions, etc."
                rows={3}
                disabled={loading}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center font-semibold">
              <span>Grand Total:</span>
              <span>{formData.currency} {calculateGrandTotal().toFixed(2)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                resetForm()
              }}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Quotation'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}