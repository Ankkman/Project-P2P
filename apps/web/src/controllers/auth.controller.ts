import { authService } from '@/services/auth.service'
import type {
  LoginCredentials,
  SignupCredentials,
} from '@/models/auth.model'

export const authController = {
  async signup(credentials: SignupCredentials) {
    const { data, error } = await authService.signup({
      email: credentials.email.trim(),
      password: credentials.password,
    })

    if (error) throw error

    return data
  },

  async login(credentials: LoginCredentials) {
    const { data, error } = await authService.login({
      email: credentials.email.trim(),
      password: credentials.password,
    })

    if (error) throw error

    return data
  },

  async logout() {
    const { error } = await authService.logout()

    if (error) throw error
  },
  
}

export function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' &&
    error !== null &&
    'code' in error
      ? error.code
      : undefined

  switch (code) {
    case 'invalid_credentials':
      return 'Incorrect email or password.'

    case 'email_not_confirmed':
      return 'Please verify your email before logging in.'

    case 'weak_password':
      return 'Please choose a stronger password.'

    case 'email_address_invalid':
      return 'Please enter a valid email address.'

    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Please try again later.'

    case 'user_already_exists':
      return 'Unable to register. Try signing in instead.'

    default:
      return 'Something went wrong. Please try again.'
  }
}