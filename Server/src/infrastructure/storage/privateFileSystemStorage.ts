import { createReadStream } from 'node:fs';
import { access, chmod, mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { AppError } from '../../shared/errors/AppError.js';
import type { PrivateFileStorage } from './fileStorage.js';

const STORAGE_KEY_PATTERN = /^[0-9a-f-]{36}\.(jpg|png|pdf)$/;

export class PrivateFileSystemStorage implements PrivateFileStorage {
  constructor(private readonly rootDirectory: string) {}

  async save(
    content: Buffer,
    extension: 'jpg' | 'png' | 'pdf',
  ): Promise<string> {
    await mkdir(this.rootDirectory, { recursive: true, mode: 0o700 });
    await chmod(this.rootDirectory, 0o700);
    const storageKey = `${randomUUID()}.${extension}`;
    const destination = this.resolvePath(storageKey);

    await writeFile(destination, content, { flag: 'wx', mode: 0o600 });

    return storageKey;
  }

  open(storageKey: string) {
    return createReadStream(this.resolvePath(storageKey));
  }

  async delete(storageKey: string): Promise<void> {
    const filePath = this.resolvePath(storageKey);
    try {
      await unlink(filePath);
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

  private resolvePath(storageKey: string): string {
    if (!STORAGE_KEY_PATTERN.test(storageKey)) {
      throw new AppError('Invalid private storage key', 400);
    }
    return path.join(this.rootDirectory, storageKey);
  }
}
