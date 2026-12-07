import { AppError } from '../../../../shared/errors/AppError.js';
import { userRepository } from '../../repositories/user.repository.js';
import { getProfileImageUrl } from '../../utils/profileImageUrl.js';

export const getMeService = {
  execute: async (userId: string) => {
    const user = await userRepository.findByIdWithPassword(userId);

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('User not found or account is inactive', 404);
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone ?? '',
      has_password: Boolean(user.password_hash),
      gender: user.gender,
      date_of_birth: user.date_of_birth,
      location: user.location ?? '',
      bio: user.bio ?? '',
      avatar_url: getProfileImageUrl(user),
      roles: user.roles,
      current_role: user.current_role,
      email_verified: user.email_verified,
      phone_verified: user.phone_verified,
      created_at: user.created_at,
    };
  },
};
