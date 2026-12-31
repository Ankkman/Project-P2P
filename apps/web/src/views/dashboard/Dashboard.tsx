import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

import {
  authController,
  getAuthErrorMessage,
} from '@/controllers/auth.controller'

import { profileController } from '@/controllers/profile.controller'
import type { Profile } from '@/models/profile.model'

import ProfileSetup from '@/views/profile/ProfileSetup'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <DashboardContent
      key={user.id}
      userId={user.id}
      email={user.email ?? ''}
    />
  )
}

interface DashboardContentProps {
  userId: string
  email: string
}

function DashboardContent({
  userId,
  email,
}: DashboardContentProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const data = await profileController.getProfile(userId)

        if (active) setProfile(data)
      } catch {
        if (active) {
          setProfileError(
            'Unable to load profile. Please refresh the page.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadProfile()

    return () => {
      active = false
    }
  }, [userId])

  async function handleLogout() {
    setSubmitting(true)
    setLogoutError('')

    try {
      await authController.logout()
    } catch (error) {
      setLogoutError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen">
      <header className="flex items-center justify-between border-b p-4">
        <h1 className="text-xl font-semibold">Project P2P</h1>

        <Button
          variant="outline"
          onClick={handleLogout}
          disabled={submitting}
        >
          {submitting ? 'Logging out...' : 'Log out'}
        </Button>
      </header>

      {logoutError && (
        <p role="alert" className="p-4 text-sm text-destructive">
          {logoutError}
        </p>
      )}

      {loading ? (
        <p className="p-6 text-muted-foreground">
          Loading profile...
        </p>
      ) : profileError || !profile ? (
        <p role="alert" className="p-6 text-destructive">
          {profileError || 'Profile not found.'}
        </p>
      ) : !profile.username || !profile.display_name ? (
        <ProfileSetup
          profile={profile}
          onComplete={setProfile}
        />
      ) : (
        <section className="mx-auto max-w-5xl space-y-4 p-6">
          <div>
            <h2 className="text-3xl font-bold">
              Welcome, {profile.display_name}
            </h2>

            <p className="text-muted-foreground">
              @{profile.username}
            </p>
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <h3 className="font-semibold">Your account</h3>

            <p>Display name: {profile.display_name}</p>
            <p>Username: @{profile.username}</p>
            <p>Email: {email}</p>
          </div>
        </section>
      )}
    </main>
  )
}