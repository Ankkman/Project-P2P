import { supabase } from '@/services/supabase'

import type {
  AuthChangeEvent,
  Session,
} from '@supabase/supabase-js'

import type {
  LoginCredentials,
  SignupCredentials,
} from '@/models/auth.model'

export const authService = {
  async signup(credentials: SignupCredentials) {
    return supabase.auth.signUp({
      ...credentials,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })
  },

  async login(credentials: LoginCredentials) {
    return supabase.auth.signInWithPassword(credentials)
  },

  async logout() {
    return supabase.auth.signOut({ scope: 'local' })
  },

  async getSession() {
    return supabase.auth.getSession()
  },

  onAuthStateChange(
    callback: (
      event: AuthChangeEvent,
      session: Session | null
    ) => void
  ) {
    return supabase.auth.onAuthStateChange(callback)
  },
}