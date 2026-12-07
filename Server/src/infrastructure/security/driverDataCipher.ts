import { env } from '../../config/env.js';
import { createAesGcmCipher } from './aesGcmCipher.js';

export const driverDataCipher = createAesGcmCipher(
  env.DRIVER_DATA_ENCRYPTION_KEY,
);
