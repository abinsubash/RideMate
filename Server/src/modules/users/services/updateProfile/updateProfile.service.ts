import { userRepository } from '../../repositories/user.repository.js';
import type { UpdateProfileInput } from '../../schemas/user.schema.js';
import { getProfileImageUrl } from '../../utils/profileImageUrl.js';

interface UpdateProfileServiceInput {
  userId: string;
  data: UpdateProfileInput;
}

export const updateProfileService = {
  execute: async ({ userId, data }: UpdateProfileServiceInput) => {
    const user = await userRepository.updateProfile(userId, data);

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      date_of_birth: user.date_of_birth,
      location: user.location,
      bio: user.bio,
      avatar_url: getProfileImageUrl(user),
      roles: user.roles,
      current_role: user.current_role,
      email_verified: user.email_verified,
      phone_verified: user.phone_verified,
      created_at: user.created_at,
    };
  },
};
