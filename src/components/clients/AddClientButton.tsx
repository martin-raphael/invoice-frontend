// app/dashboard/clients/components/AddClientButton.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, User, Upload } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AddClientForm } from '@/components/clients/AddClientForm'
import { ImportClientsModal } from '@/components/clients//ImportClientsModal'

export function AddClientButton() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Client
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowAddForm(true)}>
            <User className="h-4 w-4 mr-2" />
            Add Single Client
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowImportModal(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Import from CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddClientForm 
        open={showAddForm} 
        onOpenChange={setShowAddForm} 
      />
      
      <ImportClientsModal
        open={showImportModal}
        onOpenChange={setShowImportModal}
      />
    </>
  )
}