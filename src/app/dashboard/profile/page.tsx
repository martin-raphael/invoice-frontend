// app/dashboard/settings/profile/page.tsx
import { ProfileForm } from '@/components/profile/ProfileForm'

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your account information and company details
        </p>
      </div>
      <ProfileForm />
    </div>
  )
}