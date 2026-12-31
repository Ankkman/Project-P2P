import { useState } from 'react'
import type { FormEvent } from 'react'

import { profileController } from '@/controllers/profile.controller'
import type { Profile } from '@/models/profile.model'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface ProfileSetupProps {
  profile: Profile
  onComplete: (profile: Profile) => void
}

export default function ProfileSetup({
  profile,
  onComplete,
}: ProfileSetupProps) {
  const [displayName, setDisplayName] = useState(
    profile.display_name ?? ''
  )

  const [username, setUsername] = useState(
    profile.username ?? ''
  )

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validUsername = /^[a-z0-9_]{3,24}$/.test(username)

  const usernameError =
    username.length > 0 && !validUsername
      ? 'Use 3–24 lowercase letters, numbers or underscores.'
      : ''

  const isFormValid =
    validUsername &&
    displayName.trim().length > 0 &&
    displayName.trim().length <= 80

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isFormValid || submitting) return

    setError('')
    setSubmitting(true)

    try {
      const updatedProfile =
        await profileController.updateProfile(profile.id, {
          username,
          display_name: displayName,
        })

      onComplete(updatedProfile)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">
            Set up your profile
          </CardTitle>

          <CardDescription>
            Choose how others will discover you.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display-name">
                Display name
              </Label>

              <Input
                id="display-name"
                placeholder="Your name"
                value={displayName}
                maxLength={80}
                onChange={(event) => {
                  setDisplayName(event.target.value)
                  setError('')
                }}
                disabled={submitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>

              <Input
                id="username"
                placeholder="your_username"
                value={username}
                maxLength={24}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={Boolean(usernameError)}
                onChange={(event) => {
                  setUsername(event.target.value.toLowerCase())
                  setError('')
                }}
                disabled={submitting}
                required
              />

              <p className="text-xs text-muted-foreground">
                Others will find you using @{username || 'username'}.
              </p>

              {usernameError && (
                <p className="text-sm text-destructive">
                  {usernameError}
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-500/10 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={!isFormValid || submitting}
            >
              {submitting ? 'Saving profile...' : 'Continue'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}