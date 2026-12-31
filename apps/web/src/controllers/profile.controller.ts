import { profileService } from '@/services/profile.service'
import type { ProfileInput } from '@/models/profile.model'

export const profileController = {
  async getProfile(userId: string) {
    return profileService.getProfile(userId)
  },

  async updateProfile(userId: string, input: ProfileInput) {
    const username = input.username.trim().toLowerCase()
    const displayName = input.display_name.trim()

    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      throw new Error(
        'Username must contain 3–24 lowercase letters, numbers or underscores.'
      )
    }

    if (!displayName || displayName.length > 80) {
      throw new Error(
        'Display name must contain 1–80 characters.'
      )
    }

    try {
      return await profileService.updateProfile(userId, {
        username,
        display_name: displayName,
      })
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new Error('This username is already taken.')
      }

      throw new Error('Unable to save profile. Please try again.')
    }
  },
}