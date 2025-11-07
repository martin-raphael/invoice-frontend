// app/dashboard/quotations/components/AddQuotationButton.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, FileText, Upload } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AddQuotationForm } from './AddQuotationForm'

export function AddQuotationButton() {
  const [showAddForm, setShowAddForm] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Quotation
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowAddForm(true)}>
            <FileText className="h-4 w-4 mr-2" />
            Create New Quotation
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddQuotationForm 
        open={showAddForm} 
        onOpenChange={setShowAddForm} 
      />
    </>
  )
}