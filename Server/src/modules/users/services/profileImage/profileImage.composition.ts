import { profileImageStorage } from '../../../../infrastructure/storage/profileImageStorage.js';
import { userRepository } from '../../repositories/user.repository.js';
import { getMeService } from '../me/getMe.service.js';
import { ProfileImageService } from './profileImage.service.js';

export const profileImageService = new ProfileImageService({
  storage: profileImageStorage,
  findUser: userRepository.findById,
  setProfileImageKey: userRepository.setProfileImageKey,
  removeProfileImage: userRepository.removeProfileImage,
  getCurrentUser: getMeService.execute,
});
