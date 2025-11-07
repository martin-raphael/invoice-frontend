// app/dashboard/settings/profile/components/ProfileForm.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { authService, User } from '@/services/auth.service'
import { Save, User, Building, MapPin, Globe, FileText } from 'lucide-react'

// Define the form data structure based on User interface
interface ProfileFormData {
  name: string
  email: string
  companyName?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  country?: string
  postalCode?: string
  taxId?: string
  website?: string
}

export function ProfileForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    email: '',
    companyName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    taxId: '',
    website: '',
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Get current user from localStorage first for immediate display
      const cachedUser = authService.getUser()
      if (cachedUser) {
        setCurrentUser(cachedUser)
        setFormData({
          name: cachedUser.name || '',
          email: cachedUser.email || '',
          companyName: cachedUser.companyName || '',
          phone: cachedUser.phone || '',
          address: cachedUser.address || '',
          city: '',
          state: '',
          country: '',
          postalCode: '',
          taxId: '',
          website: '',
        })
      }

      // Fetch fresh data from API
      const response = await authService.getCurrentUser()
      if (response.user) {
        setCurrentUser(response.user)
        setFormData({
          name: response.user.name || '',
          email: response.user.email || '',
          companyName: response.user.companyName || '',
          phone: response.user.phone || '',
          address: response.user.address || '',
          city: '',
          state: '',
          country: '',
          postalCode: '',
          taxId: '',
          website: '',
        })
        
        // Update localStorage with fresh data
        const token = authService.getToken()
        if (token) {
          authService.setAuth(token, response.user)
        }
      }
    } catch (error: any) {
      console.error('Error loading profile:', error)
      setError(error.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      // Prepare data for update - only include fields that exist in User interface
      const updateData: Partial<User> = {
        name: formData.name || undefined,
        companyName: formData.companyName || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        // Note: city, state, country, postalCode, taxId, website might need to be stored
        // in address field or handled differently based on your backend
      }

      const response = await authService.updateProfile(updateData)
      if (response.user) {
        setCurrentUser(response.user)
        setSuccess('Profile updated successfully!')
        
        // Update form data with the response
        setFormData(prev => ({
          ...prev,
          name: response.user.name || '',
          companyName: response.user.companyName || '',
          phone: response.user.phone || '',
          address: response.user.address || '',
        }))
        
        router.refresh()
      }
    } catch (error: any) {
      console.error('Error updating profile:', error)
      let errorMessage = 'Failed to update profile'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear success message when user starts editing
    if (success) setSuccess(null)
  }

  // Calculate profile completeness based on available fields
  const getProfileCompleteness = () => {
    const fields = [
      currentUser?.name,
      currentUser?.companyName,
      currentUser?.phone,
      currentUser?.address,
    ]
    const completedFields = fields.filter(field => field && field.trim() !== '').length
    return Math.round((completedFields / fields.length) * 100)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Success/Error Messages */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <p className="text-green-600 dark:text-green-400">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
            <CardDescription>
              Your personal details and contact information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Your full name"
                  disabled={saving}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={formData.email}
                  disabled
                  className="bg-gray-50 dark:bg-gray-800"
                  placeholder="Your email address"
                />
                <p className="text-xs text-gray-500">Email cannot be changed</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  disabled={saving}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Information
            </CardTitle>
            <CardDescription>
              Your company details for invoices and quotations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                placeholder="Your company name"
                disabled={saving}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taxId">Tax ID / VAT Number</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => handleChange('taxId', e.target.value)}
                  placeholder="Tax identification number"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://yourcompany.com"
                  disabled={saving}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Address Information
            </CardTitle>
            <CardDescription>
              Your business address for official documents
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">Street Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="123 Business Street"
                rows={2}
                disabled={saving}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="City"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State / Province</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  placeholder="State"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => handleChange('postalCode', e.target.value)}
                  placeholder="Postal code"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => handleChange('country', e.target.value)}
                  placeholder="Country"
                  disabled={saving}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Completeness */}
        {currentUser && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Profile Completeness
              </CardTitle>
              <CardDescription>
                Complete your profile for professional invoices and quotations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Profile Complete</span>
                  <Badge variant="default">
                    {getProfileCompleteness()}%
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {[
                    { field: 'name', label: 'Full Name', value: currentUser.name },
                    { field: 'companyName', label: 'Company Name', value: currentUser.companyName },
                    { field: 'address', label: 'Address', value: currentUser.address },
                    { field: 'phone', label: 'Phone', value: currentUser.phone },
                  ].map(({ field, label, value }) => (
                    <div key={field} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
                      <Badge variant={value ? "default" : "outline"}>
                        {value ? 'Complete' : 'Missing'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="min-w-32">
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}