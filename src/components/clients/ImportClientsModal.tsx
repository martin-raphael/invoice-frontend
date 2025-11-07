// app/dashboard/clients/components/ImportClientsModal.tsx
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Download, Upload, FileText, CheckCircle, XCircle } from 'lucide-react'
import { apiClient, ApiError } from '@/lib/api-client'

interface ImportClientsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface CSVClient {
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
}

interface ImportResponse {
  message: string
  data: any[]
  stats: {
    total: number
    imported: number
    failed: number
  }
}

export function ImportClientsModal({ open, onOpenChange }: ImportClientsModalProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<CSVClient[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [importResults, setImportResults] = useState<ImportResponse | null>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const csvText = e.target?.result as string
      parseCSV(csvText)
    }
    reader.readAsText(file)
  }

  const parseCSV = (csvText: string) => {
    const lines = csvText.split('\n').filter(line => line.trim())
    if (lines.length < 2) {
      setErrors(['CSV file is empty or invalid'])
      return
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const requiredHeader = 'name'
    
    if (!headers.includes(requiredHeader)) {
      setErrors([`CSV must contain a 'name' column`])
      return
    }

    const parsedClients: CSVClient[] = []
    const newErrors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      const client: CSVClient = { name: '' }

      headers.forEach((header, index) => {
        if (header === 'name' && values[index]) {
          client.name = values[index]
        } else if (values[index]) {
          client[header as keyof CSVClient] = values[index]
        }
      })

      if (!client.name) {
        newErrors.push(`Row ${i + 1}: Client name is required`)
        continue
      }

      parsedClients.push(client)
    }

    setClients(parsedClients)
    setErrors(newErrors)
    setImportResults(null)
  }

  const handleImport = async () => {
    if (clients.length === 0) return

    setLoading(true)
    setErrors([])

    try {
      const response = await apiClient.post<ImportResponse>('/clients/import', { clients })
      
      setImportResults(response)
      router.refresh()
      
      // Auto-close after successful import
      setTimeout(() => {
        onOpenChange(false)
        setClients([])
        setErrors([])
        setImportResults(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }, 2000)
      
    } catch (error: any) {
      console.error('Error importing clients:', error)
      if (error.details && Array.isArray(error.details)) {
        setErrors(error.details.map((d: any) => d.msg || d.message || d))
      } else {
        setErrors([error.message || 'Failed to import clients. Please try again.'])
      }
    } finally {
      setLoading(false)
    }
  }

  const downloadTemplate = () => {
    const headers = ['name', 'email', 'phone', 'companyName', 'address', 'city', 'state', 'country', 'postalCode', 'taxId', 'website', 'notes']
    const template = [headers.join(','), 'John Doe,john@example.com,+1 (555) 123-4567,Acme Inc.,123 Main St,New York,NY,USA,10001,123-45-6789,https://acme.com,Important client'].join('\n')
    
    const blob = new Blob([template], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'clients_template.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleClose = () => {
    onOpenChange(false)
    setClients([])
    setErrors([])
    setImportResults(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import Clients from CSV</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Download Template */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Download CSV Template</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Use our template to ensure proper formatting
                </p>
              </div>
              <Button variant="outline" onClick={downloadTemplate} disabled={loading}>
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-3">
            <Label>Upload CSV File</Label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
                disabled={loading}
              />
              <FileText className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Drag and drop your CSV file here, or click to browse
              </p>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                <Upload className="h-4 w-4 mr-2" />
                Choose File
              </Button>
            </div>
          </div>

          {/* Import Results */}
          {importResults && (
            <div className="space-y-2">
              <Label className="text-green-600">Import Results</Label>
              <div className="border border-green-200 dark:border-green-800 rounded-lg p-4 bg-green-50 dark:bg-green-900/20">
                <div className="flex items-center text-sm text-green-600 dark:text-green-400">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {importResults.message}
                </div>
                <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                  Successfully imported {importResults.stats.imported} of {importResults.stats.total} clients
                </div>
              </div>
            </div>
          )}

          {/* Preview */}
          {clients.length > 0 && !importResults && (
            <div className="space-y-3">
              <Label>Preview ({clients.length} clients)</Label>
              <div className="border rounded-lg max-h-60 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="p-2 text-left">Name</th>
                      <th className="p-2 text-left">Email</th>
                      <th className="p-2 text-left">Company</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.slice(0, 10).map((client, index) => (
                      <tr key={index} className="border-t">
                        <td className="p-2">{client.name}</td>
                        <td className="p-2">{client.email || '-'}</td>
                        <td className="p-2">{client.companyName || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {clients.length > 10 && (
                  <div className="p-2 text-center text-sm text-gray-500">
                    ... and {clients.length - 10} more clients
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Errors */}
          {errors.length > 0 && (
            <div className="space-y-2">
              <Label className="text-red-600">Errors</Label>
              <div className="border border-red-200 dark:border-red-800 rounded-lg p-4 bg-red-50 dark:bg-red-900/20">
                {errors.map((error, index) => (
                  <div key={index} className="flex items-center text-sm text-red-600 dark:text-red-400">
                    <XCircle className="h-4 w-4 mr-2" />
                    {error}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={loading || clients.length === 0 || errors.length > 0 || !!importResults}
            >
              {loading ? (
                'Importing...'
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Import {clients.length > 0 ? `(${clients.length})` : ''}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}