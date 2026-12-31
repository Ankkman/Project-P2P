import { supabase } from '@/services/supabase'
import type { Profile, ProfileInput } from '@/models/profile.model'

export const profileService = {
  async getProfile(userId: string): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error

    return data
  },

  async updateProfile(
    userId: string,
    profile: ProfileInput
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update(profile)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error

    return data
  },
}