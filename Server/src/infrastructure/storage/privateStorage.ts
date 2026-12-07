import path from 'node:path';

import { env } from '../../config/env.js';
import { PrivateFileSystemStorage } from './privateFileSystemStorage.js';

export const privateStorage = new PrivateFileSystemStorage(
  path.resolve(env.PRIVATE_STORAGE_ROOT),
);
