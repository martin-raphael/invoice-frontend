// app/dashboard/products/components/ProductList.tsx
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { MoreHorizontal, Search, Edit, Trash2, Eye, Plus, Package } from 'lucide-react'
import { apiClient } from '@/lib/api-client'

interface Product {
  id: string
  name: string
  description: string | null
  sku: string | null
  price: number
  cost: number | null
  unit: string
  taxRate: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface ProductsResponse {
  success: boolean
  data: Product[]
  pagination?: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

interface ProductFormData {
  name: string
  description: string
  sku: string
  price: string
  cost: string
  unit: string
  taxRate: string
  isActive: boolean
}

export function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    sku: '',
    price: '',
    cost: '',
    unit: 'pcs',
    taxRate: '0',
    isActive: true
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<ProductsResponse>('/products')
      setProducts(response.data)
    } catch (error: any) {
      console.error('Error fetching products:', error)
      setError(error.message || 'Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product)
    setViewDialogOpen(true)
  }

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product)
    setFormData({
      name: product.name || '',
      description: product.description || '',
      sku: product.sku || '',
      price: product.price.toString(),
      cost: product.cost?.toString() || '',
      unit: product.unit || 'pcs',
      taxRate: product.taxRate.toString(),
      isActive: product.isActive
    })
    setEditDialogOpen(true)
  }

  const handleCreateProduct = () => {
    setFormData({
      name: '',
      description: '',
      sku: '',
      price: '',
      cost: '',
      unit: 'pcs',
      taxRate: '0',
      isActive: true
    })
    setCreateDialogOpen(true)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    const isEdit = !!selectedProduct

    try {
      setSaving(true)
      
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        cost: formData.cost ? parseFloat(formData.cost) : null,
        taxRate: parseFloat(formData.taxRate)
      }

      if (isEdit) {
        await apiClient.put(`/products/${selectedProduct!.id}`, payload)
        setEditDialogOpen(false)
      } else {
        await apiClient.post('/products', payload)
        setCreateDialogOpen(false)
      }
      
      fetchProducts()
    } catch (error: any) {
      console.error('Error saving product:', error)
      alert(error.message || `Failed to ${isEdit ? 'update' : 'create'} product`)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return
    }

    try {
      await apiClient.delete(`/products/${productId}`)
      fetchProducts()
    } catch (error: any) {
      console.error('Error deleting product:', error)
      alert(error.message || 'Failed to delete product')
    }
  }

  const handleFormChange = (field: keyof ProductFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.description?.toLowerCase().includes(search.toLowerCase()) ||
    product.sku?.toLowerCase().includes(search.toLowerCase())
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
          onClick={fetchProducts} 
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
      {/* Create/Edit Dialogs */}
      <Dialog open={createDialogOpen || editDialogOpen} onOpenChange={open => {
        if (!open) {
          setCreateDialogOpen(false)
          setEditDialogOpen(false)
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {createDialogOpen ? 'Create New Product' : 'Edit Product'}
            </DialogTitle>
            <DialogDescription>
              {createDialogOpen 
                ? 'Add a new product or service to your catalog' 
                : 'Update product information'
              }
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSaveProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  disabled={saving}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => handleFormChange('sku', e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={formData.unit}
                  onChange={(e) => handleFormChange('unit', e.target.value)}
                  disabled={saving}
                  placeholder="pcs, hours, kg, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => handleFormChange('price', e.target.value)}
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost">Cost</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.cost}
                  onChange={(e) => handleFormChange('cost', e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.taxRate}
                  onChange={(e) => handleFormChange('taxRate', e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2 flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => handleFormChange('isActive', e.target.checked)}
                  disabled={saving}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <Label htmlFor="isActive" className="ml-2">
                  Active Product
                </Label>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCreateDialogOpen(false)
                  setEditDialogOpen(false)
                }}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : (createDialogOpen ? 'Create Product' : 'Save Changes')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
            <DialogDescription>
              Complete information for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm text-gray-500">Product Name</Label>
                  <p className="font-medium">{selectedProduct.name}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Status</Label>
                  <div className="mt-1">
                    <Badge variant={selectedProduct.isActive ? "default" : "secondary"}>
                      {selectedProduct.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">SKU</Label>
                  <p className="font-medium">{selectedProduct.sku || '-'}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Unit</Label>
                  <p className="font-medium">{selectedProduct.unit}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Price</Label>
                  <p className="font-medium">${selectedProduct.price.toFixed(2)}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Cost</Label>
                  <p className="font-medium">
                    {selectedProduct.cost ? `$${selectedProduct.cost.toFixed(2)}` : '-'}
                  </p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Tax Rate</Label>
                  <p className="font-medium">{selectedProduct.taxRate}%</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Created</Label>
                  <p className="font-medium">
                    {new Date(selectedProduct.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {selectedProduct.description && (
                <div>
                  <Label className="text-sm text-gray-500">Description</Label>
                  <p className="font-medium mt-1 text-gray-700 dark:text-gray-300">
                    {selectedProduct.description}
                  </p>
                </div>
              )}

              <DialogFooter>
                <Button
                  onClick={() => {
                    setViewDialogOpen(false)
                    handleEditProduct(selectedProduct)
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Product
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setViewDialogOpen(false)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Product List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Button onClick={handleCreateProduct} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Tax Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                  <TableCell 
                    className="font-medium"
                    onClick={() => handleViewProduct(product)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded flex items-center justify-center">
                        <Package className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <div className="font-medium">{product.name}</div>
                        {product.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {product.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    {product.sku || '-'}
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    ${product.price.toFixed(2)}
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    {product.cost ? `$${product.cost.toFixed(2)}` : '-'}
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    {product.unit}
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    {product.taxRate}%
                  </TableCell>
                  <TableCell onClick={() => handleViewProduct(product)}>
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewProduct(product)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditProduct(product)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDeleteProduct(product.id)}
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
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {products.length === 0 ? 'No products found. Add your first product!' : 'No products match your search.'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}