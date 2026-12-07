import path from 'node:path';

import { env } from '../../config/env.js';
import { FileSystemProfileImageStorage } from './fileSystemProfileImageStorage.js';

export const profileImageStorage = new FileSystemProfileImageStorage(
  path.resolve(env.PROFILE_IMAGE_STORAGE_ROOT),
);
