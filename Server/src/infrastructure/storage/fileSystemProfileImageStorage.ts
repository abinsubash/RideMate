import { createReadStream } from 'node:fs';
import { access, mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { AppError } from '../../shared/errors/AppError.js';
import type {
  ProfileImageExtension,
  ProfileImageFileStorage,
} from './profileImageFileStorage.js';

const STORAGE_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png)$/i;

export class FileSystemProfileImageStorage
  implements ProfileImageFileStorage
{
  constructor(private readonly rootDirectory: string) {}

  async save(
    content: Buffer,
    extension: ProfileImageExtension,
  ): Promise<string> {
    await mkdir(this.rootDirectory, { recursive: true });

    const storageKey = `${randomUUID()}.${extension}`;
    await writeFile(this.resolvePath(storageKey), content, {
      flag: 'wx',
      mode: 0o600,
    });

    return storageKey;
  }

  open(storageKey: string) {
    return createReadStream(this.resolvePath(storageKey));
  }

  async exists(storageKey: string): Promise<boolean> {
    try {
      await access(this.resolvePath(storageKey));
      return true;
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return false;
      }
      throw error;
    }
  }

  async delete(storageKey: string): Promise<void> {
    try {
      await unlink(this.resolvePath(storageKey));
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }
      throw error;
    }
  }

  private resolvePath(storageKey: string): string {
    if (!STORAGE_KEY_PATTERN.test(storageKey)) {
      throw new AppError('Invalid profile image key', 400);
    }
    return path.join(this.rootDirectory, storageKey);
  }
}
