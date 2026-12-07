import type { ReadStream } from 'node:fs';

export type ProfileImageExtension = 'jpg' | 'png';

export interface ProfileImageFileStorage {
  save(content: Buffer, extension: ProfileImageExtension): Promise<string>;
  open(storageKey: string): ReadStream;
  exists(storageKey: string): Promise<boolean>;
  delete(storageKey: string): Promise<void>;
}
