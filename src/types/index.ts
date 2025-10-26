export interface Invoice {
  id: string
  number: string
  client: Client
  items: InvoiceItem[]
  total: number
  status: 'draft' | 'sent' | 'paid' | 'overdue'
  dueDate: string
  createdAt: string
}

export interface Client {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}