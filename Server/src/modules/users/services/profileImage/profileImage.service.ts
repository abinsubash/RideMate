import { AppError } from '../../../../shared/errors/AppError.js';
import type { ProfileImageFileStorage } from '../../../../infrastructure/storage/profileImageFileStorage.js';
import { userRepository } from '../../repositories/user.repository.js';
import { getMeService } from '../me/getMe.service.js';

const MAX_PROFILE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const FILE_SIGNATURES = [
  {
    mimeType: 'image/jpeg',
    extension: 'jpg',
    matches: (buffer: Buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  {
    mimeType: 'image/png',
    extension: 'png',
    matches: (buffer: Buffer) =>
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
] as const;

export interface UploadedProfileImage {
  buffer: Buffer;
  mimetype: string;
  size: number;
}

export function detectProfileImageType(file: UploadedProfileImage) {
  if (
    !Buffer.isBuffer(file.buffer) ||
    file.size < 1 ||
    file.buffer.length !== file.size
  ) {
    throw new AppError('Uploaded profile image is empty or invalid', 400);
  }
  if (
    file.size > MAX_PROFILE_IMAGE_SIZE_BYTES ||
    file.buffer.length > MAX_PROFILE_IMAGE_SIZE_BYTES
  ) {
    throw new AppError('Profile image exceeds the 5 MB limit', 413);
  }

  const detected = FILE_SIGNATURES.find((signature) =>
    signature.matches(file.buffer),
  );
  if (!detected || detected.mimeType !== file.mimetype) {
    throw new AppError(
      'Profile image content does not match an allowed image type',
      400,
    );
  }
  return detected;
}

interface ProfileImageServiceDependencies {
  storage: ProfileImageFileStorage;
  findUser: typeof userRepository.findById;
  setProfileImageKey: typeof userRepository.setProfileImageKey;
  removeProfileImage: typeof userRepository.removeProfileImage;
  getCurrentUser: typeof getMeService.execute;
}

async function logCleanupFailure(
  storage: ProfileImageFileStorage,
  storageKey: string,
  action: string,
): Promise<void> {
  try {
    await storage.delete(storageKey);
  } catch (error) {
    console.error(action, {
      storageKey,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export class ProfileImageService {
  constructor(
    private readonly dependencies: ProfileImageServiceDependencies,
  ) {}

  async upload(userId: string, file: UploadedProfileImage) {
    const fileType = detectProfileImageType(file);
    const existingUser = await this.dependencies.findUser(userId);
    if (!existingUser || existingUser.status !== 'ACTIVE') {
      throw new AppError('User not found or account is inactive', 404);
    }

    const previousStorageKey = existingUser.profile_image_key;
    const storageKey = await this.dependencies.storage.save(
      file.buffer,
      fileType.extension,
    );

    let updatedUser;
    try {
      updatedUser = await this.dependencies.setProfileImageKey(
        userId,
        storageKey,
      );
      if (!updatedUser) {
        throw new AppError('Unable to update profile image', 404);
      }
    } catch (error) {
      await logCleanupFailure(
        this.dependencies.storage,
        storageKey,
        'Unable to clean up an unlinked profile image',
      );
      throw error;
    }

    if (previousStorageKey && previousStorageKey !== storageKey) {
      await logCleanupFailure(
        this.dependencies.storage,
        previousStorageKey,
        'Unable to remove the replaced profile image',
      );
    }

    return this.dependencies.getCurrentUser(userId);
  }

  async remove(userId: string) {
    const existingUser = await this.dependencies.findUser(userId);
    if (!existingUser || existingUser.status !== 'ACTIVE') {
      throw new AppError('User not found or account is inactive', 404);
    }

    const previousStorageKey = existingUser.profile_image_key;
    const updatedUser = await this.dependencies.removeProfileImage(userId);
    if (!updatedUser) {
      throw new AppError('Unable to remove profile image', 404);
    }

    if (previousStorageKey) {
      await logCleanupFailure(
        this.dependencies.storage,
        previousStorageKey,
        'Unable to remove the deleted profile image',
      );
    }

    return this.dependencies.getCurrentUser(userId);
  }

  async openPublicImage(storageKey: string) {
    if (!(await this.dependencies.storage.exists(storageKey))) {
      throw new AppError('Profile image not found', 404);
    }

    const extension = storageKey.endsWith('.png') ? 'png' : 'jpg';
    return {
      stream: this.dependencies.storage.open(storageKey),
      mimeType: extension === 'png' ? 'image/png' : 'image/jpeg',
    };
  }
}
