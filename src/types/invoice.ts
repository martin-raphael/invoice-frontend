export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  taxRate: number
  discount: number
  total: number
  taxAmount: number
  discountAmount: number
  netTotal: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  status: 'draft' | 'sent' | 'viewed' | 'partial' | 'paid' | 'overdue' | 'cancelled' | 'refunded'
  issueDate: string
  dueDate: string
  currency: string
  taxRate: number
  discount: number
  notes?: string
  terms?: string
  paymentInstructions?: string
  createdAt: string
  updatedAt: string
  
  // Computed fields
  subtotal: number
  taxAmount: number
  discountAmount: number
  grandTotal: number
  amountPaid: number
  balanceDue: number

  // Relations
  userId: string
  clientId: string
  client: Client
  items: InvoiceItem[]
  payments: Payment[]
}

export interface Client {
  id: string
  name: string
  email?: string
  phone?: string
  companyName?: string
  address?: string
  city?: string
  state?: string
  country?: string
  postalCode?: string
  taxId?: string
  website?: string
  notes?: string
  status: 'active' | 'inactive' | 'archived'
}

export interface Payment {
  id: string
  amount: number
  paymentDate: string
  paymentMethod: 'cash' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'paypal' | 'stripe' | 'check' | 'other'
  reference?: string
  notes?: string
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded'
}

export interface User {
  id: string
  name?: string
  email: string
  emailVerified: boolean
  imageUrl?: string
  password?: string
  role: 'USER' | 'ADMIN'

  // Profile fields for invoicing
  companyName?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  country?: string
  postalCode?: string
  taxId?: string
  website?: string

  // Email verification + password reset tokens
  emailToken?: string
  emailTokenExp?: string
  resetToken?: string
  resetTokenExp?: string

  createdAt: string
  updatedAt: string

  // Relations
}