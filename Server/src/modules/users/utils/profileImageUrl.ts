import type { IUser } from '../types/user.types.js';

export function getProfileImageUrl(
  user: Pick<IUser, 'avatar_url' | 'profile_image_key'>,
): string {
  if (user.profile_image_key) {
    return `/api/v1/users/profile-images/${encodeURIComponent(
      user.profile_image_key,
    )}`;
  }
  return user.avatar_url ?? '';
}
