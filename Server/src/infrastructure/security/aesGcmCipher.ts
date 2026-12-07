import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const KEY_BYTES = 32;
const IV_BYTES = 12;
const AUTH_TAG_BYTES = 16;
const VERSION = 'v1';

function decodeKey(key: string): Buffer {
  const decoded = Buffer.from(key, 'base64');
  if (decoded.length !== KEY_BYTES) {
    throw new Error('Encryption key must decode to 32 bytes');
  }
  return decoded;
}

export function createAesGcmCipher(key: string) {
  const keyBytes = decodeKey(key);

  return {
    encrypt(value: string): string {
      const iv = randomBytes(IV_BYTES);
      const cipher = createCipheriv('aes-256-gcm', keyBytes, iv);
      const ciphertext = Buffer.concat([
        cipher.update(value, 'utf8'),
        cipher.final(),
      ]);
      const authTag = cipher.getAuthTag();
      return [
        VERSION,
        iv.toString('base64url'),
        authTag.toString('base64url'),
        ciphertext.toString('base64url'),
      ].join('.');
    },

    decrypt(payload: string): string {
      const [version, ivValue, authTagValue, ciphertextValue, extra] =
        payload.split('.');

      if (
        version !== VERSION ||
        !ivValue ||
        !authTagValue ||
        ciphertextValue === undefined ||
        extra !== undefined
      ) {
        throw new Error('Invalid encrypted data');
      }

      const iv = Buffer.from(ivValue, 'base64url');
      const authTag = Buffer.from(authTagValue, 'base64url');
      const ciphertext = Buffer.from(ciphertextValue, 'base64url');
      if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) {
        throw new Error('Invalid encrypted data');
      }

      const decipher = createDecipheriv('aes-256-gcm', keyBytes, iv);
      decipher.setAuthTag(authTag);
      return Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
      ]).toString('utf8');
    },
  };
}
