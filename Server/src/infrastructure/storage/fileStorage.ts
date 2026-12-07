import type { ReadStream } from 'node:fs';

export interface PrivateFileStorage {
  save(content: Buffer, extension: 'jpg' | 'png' | 'pdf'): Promise<string>;
  open(storageKey: string): ReadStream;
  exists(storageKey: string): Promise<boolean>;
  delete(storageKey: string): Promise<void>;
}
