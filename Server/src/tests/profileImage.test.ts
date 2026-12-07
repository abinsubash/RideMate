import assert from 'node:assert/strict';
import { test } from 'node:test';

import { AppError } from '../shared/errors/AppError.js';
import { detectProfileImageType } from '../modules/users/services/profileImage/profileImage.service.js';

test('profile images are identified from their actual JPEG and PNG signatures', () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  assert.equal(
    detectProfileImageType({
      buffer: jpeg,
      mimetype: 'image/jpeg',
      size: jpeg.length,
    }).extension,
    'jpg',
  );
  assert.equal(
    detectProfileImageType({
      buffer: png,
      mimetype: 'image/png',
      size: png.length,
    }).extension,
    'png',
  );
});

test('profile images reject mismatched content types and unsupported content', () => {
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  assert.throws(
    () =>
      detectProfileImageType({
        buffer: png,
        mimetype: 'image/jpeg',
        size: png.length,
      }),
    (error: unknown) =>
      error instanceof AppError &&
      error.message ===
        'Profile image content does not match an allowed image type',
  );

  assert.throws(
    () =>
      detectProfileImageType({
        buffer: Buffer.from('not an image'),
        mimetype: 'image/png',
        size: 12,
      }),
    AppError,
  );
});

test('profile images enforce the 5 MB limit and consistent byte length', () => {
  const oversizedImage = Buffer.alloc(5 * 1024 * 1024 + 1);
  oversizedImage.set([0xff, 0xd8, 0xff]);

  assert.throws(
    () =>
      detectProfileImageType({
        buffer: oversizedImage,
        mimetype: 'image/jpeg',
        size: oversizedImage.length,
      }),
    (error: unknown) =>
      error instanceof AppError &&
      error.message === 'Profile image exceeds the 5 MB limit',
  );

  const image = Buffer.from([0xff, 0xd8, 0xff]);
  assert.throws(
    () =>
      detectProfileImageType({
        buffer: image,
        mimetype: 'image/jpeg',
        size: image.length + 1,
      }),
    AppError,
  );
});
