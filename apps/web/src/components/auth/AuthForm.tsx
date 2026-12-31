import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import {
  authController,
  getAuthErrorMessage,
} from '@/controllers/auth.controller'

import { useAuth } from '@/hooks/useAuth'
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

interface AuthFormProps {
  mode: 'login' | 'signup'
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()
  const { session, loading } = useAuth()

  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // UI state
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Real-time validation
  const passwordError =
    isSignup && password.length > 0 && password.length < 8
      ? 'Password must contain at least 8 characters.'
      : ''

  const confirmPasswordError =
    isSignup &&
    confirmPassword.length > 0 &&
    password !== confirmPassword
      ? 'Passwords do not match.'
      : ''

  const isFormValid =
    email.trim().length > 0 &&
    password.length > 0 &&
    (!isSignup ||
      (password.length >= 8 && password === confirmPassword))

  // Handle form submission
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setMessage('')

    if (submitting) return

    if (isSignup && password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      if (isSignup) {
        const data = await authController.signup({
          email,
          password,
        })

        if (!data.session) {
          setMessage(
            'Check your inbox for a verification link. If you already have an account, please log in instead.'
          )
        }

        setPassword('')
        setConfirmPassword('')
      } else {
        await authController.login({
          email,
          password,
        })
      }
    } catch (error) {
      setError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  // Initial session loading
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    )
  }

  // Redirect authenticated users
  if (session) {
    return <Navigate to="/dashboard" replace />
  }

  // Email verification screen
  if (isSignup && message) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">
              Check your email
            </CardTitle>

            <CardDescription role="status">
              {message}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-md border bg-muted/50 p-3">
              <p className="text-sm text-muted-foreground">
                Email address
              </p>

              <p className="break-all font-medium">
                {email.trim()}
              </p>
            </div>

            <Button
            type="button"
            className="w-full"
            onClick={() => navigate('/login')}
            >
            Back to login
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setMessage('')
                setError('')
                setEmail('')
                setPassword('')
                setConfirmPassword('')
              }}
            >
              Use a different email
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  // Login and signup form
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">
            {isSignup ? 'Create an account' : 'Log in'}
          </CardTitle>

          <CardDescription>
            {isSignup
              ? 'Enter your details to get started.'
              : 'Log in to your account to continue.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>

              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError('')
                }}
                disabled={submitting}
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <Input
                id="password"
                type="password"
                autoComplete={
                  isSignup ? 'new-password' : 'current-password'
                }
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setError('')
                }}
                minLength={isSignup ? 8 : undefined}
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError ? 'password-error' : undefined
                }
                disabled={submitting}
                required
              />

              {passwordError && (
                <p
                  id="password-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Confirm password — signup only */}
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="confirm-password">
                  Confirm password
                </Label>

                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    setError('')
                  }}
                  aria-invalid={Boolean(confirmPasswordError)}
                  aria-describedby={
                    confirmPasswordError
                      ? 'confirm-password-error'
                      : undefined
                  }
                  disabled={submitting}
                  required
                />

                {confirmPasswordError && (
                  <p
                    id="confirm-password-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {confirmPasswordError}
                  </p>
                )}
              </div>
            )}

            {/* Authentication error */}
            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-500/10 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full"
              disabled={submitting || !isFormValid}
            >
              {submitting
                ? isSignup
                  ? 'Creating account...'
                  : 'Logging in...'
                : isSignup
                  ? 'Create account'
                  : 'Log in'}
            </Button>

            {/* Switch between login and signup */}
            <p className="text-center text-sm text-muted-foreground">
              {isSignup
                ? 'Already have an account? '
                : "Don't have an account? "}

              <Link
                to={isSignup ? '/login' : '/signup'}
                className="font-medium text-primary hover:underline"
              >
                {isSignup ? 'Log in' : 'Sign up'}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}