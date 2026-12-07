import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createAesGcmCipher } from '../infrastructure/security/aesGcmCipher.js';
import {
  driverApplicationBodySchema,
  driverDraftBodySchema,
} from '../modules/drivers/schemas/driver.schema.js';
import {
  vehicleBodySchema,
  vehicleDraftBodySchema,
  vehicleSubmitRequestSchema,
} from '../modules/vehicles/schemas/vehicle.schema.js';
import { normalizeRegistrationNumber } from '../modules/vehicles/services/vehicle.service.js';

const futureDate = '2099-12-31';

test('AES-GCM encrypts values and rejects modified authentication tags', () => {
  const cipher = createAesGcmCipher(Buffer.alloc(32, 7).toString('base64'));
  const encrypted = cipher.encrypt('licence-and-upi');

  assert.notEqual(encrypted, 'licence-and-upi');
  assert.equal(cipher.decrypt(encrypted), 'licence-and-upi');

  const segments = encrypted.split('.');
  const tag = Buffer.from(segments[2]!, 'base64url');
  tag[0] = tag[0]! ^ 1;
  segments[2] = tag.toString('base64url');
  assert.throws(() => cipher.decrypt(segments.join('.')));
});

test('driver application normalizes licence and parses multipart categories', () => {
  const result = driverApplicationBodySchema.parse({
    licence_number: 'kl-12 1234567',
    licence_expiry_date: futureDate,
    licence_categories: '["LMV","MCWG"]',
    upi_id: 'Ashik@OKAxis',
  });

  assert.equal(result.licence_number, 'KL121234567');
  assert.deepEqual(result.licence_categories, ['LMV', 'MCWG']);
  assert.equal(result.upi_id, 'ashik@okaxis');
});

test('driver application rejects expired licence dates', () => {
  const result = driverApplicationBodySchema.safeParse({
    licence_number: 'KL121234567',
    licence_expiry_date: '2000-01-01',
    licence_categories: ['LMV'],
    upi_id: 'ashik@okaxis',
  });

  test('driver application drafts accept and normalize partial values', () => {
    const result = driverDraftBodySchema.parse({
      licence_number: 'kl 12 ab',
      licence_categories: '["LMV"]',
      upi_id: 'Name@Bank',
    });

    assert.equal(result.licence_number, 'KL12AB');
    assert.deepEqual(result.licence_categories, ['LMV']);
    assert.equal(result.upi_id, 'name@bank');
    assert.equal(result.licence_expiry_date, undefined);
  });

  assert.equal(result.success, false);
});

test('vehicle registration number is normalized before persistence', () => {
  const result = vehicleBodySchema.parse({
    catalog_id: '507f1f77bcf86cd799439011',
    colour: 'Blue',
    registration_number: 'kl 07-ab 1234',
    seats: '5',
    ownership_type: 'OWN',
    insurance_expiry_date: futureDate,
    puc_expiry_date: futureDate,
  });

  assert.equal(result.registration_number, 'KL07AB1234');
  assert.equal(normalizeRegistrationNumber('kl 07-ab 1234'), 'KL07AB1234');
});

test('vehicle resubmission request accepts its route id separately from the body', () => {
  const result = vehicleSubmitRequestSchema.parse({
    body: {
      catalog_id: '507f1f77bcf86cd799439011',
      colour: 'Blue',
      registration_number: 'KL07AB1234',
      seats: '5',
      ownership_type: 'OWN',
      insurance_expiry_date: futureDate,
      puc_expiry_date: futureDate,
    },
    params: { id: '507f1f77bcf86cd799439012' },
    query: {},
  });

  assert.equal(result.params.id, '507f1f77bcf86cd799439012');
  assert.equal(result.body.registration_number, 'KL07AB1234');
});

test('vehicle schema requires ordered rental dates only for rentals', () => {
  const result = vehicleBodySchema.safeParse({
    catalog_id: '507f1f77bcf86cd799439011',
    colour: 'Blue',
    registration_number: 'KL07AB1234',
    seats: 5,
    ownership_type: 'RENTAL',
    rental_start_date: '2027-01-02',
    rental_end_date: '2027-01-01',
    insurance_expiry_date: futureDate,
    puc_expiry_date: futureDate,
  });

  test('vehicle drafts accept incomplete details and normalize registrations', () => {
    const result = vehicleDraftBodySchema.parse({
      registration_number: 'kl 07-ab',
      seats: '',
      insurance_expiry_date: '',
    });

    assert.equal(result.registration_number, 'KL07AB');
    assert.equal(result.seats, null);
    assert.equal(result.insurance_expiry_date, null);
  });

  test('vehicle drafts reject invalid calendar dates', () => {
    const result = vehicleDraftBodySchema.safeParse({
      rental_start_date: '2027-02-31',
    });

    assert.equal(result.success, false);
  });

  assert.equal(result.success, false);
});
