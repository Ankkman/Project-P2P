import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

import {
  authController,
  getAuthErrorMessage,
} from '@/controllers/auth.controller'

import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { user } = useAuth()

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setSubmitting(true)
    setError('')

    try {
      await authController.logout()
    } catch (error) {
      setError(getAuthErrorMessage(error))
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
          {submitting ? 'Signing out...' : 'Sign out'}
        </Button>
      </header>

      <section className="mx-auto max-w-5xl space-y-4 p-6">
        <h2 className="text-3xl font-bold">Dashboard</h2>

        <p className="text-muted-foreground">
          You are successfully authenticated.
        </p>

        <div className="rounded-lg border p-4">
          <p className="font-medium">Account email</p>
          <p>{user?.email}</p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
      </section>
    </main>
  )
}