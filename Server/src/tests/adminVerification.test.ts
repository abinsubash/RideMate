import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  adminDriverListRequestSchema,
  adminDriverReviewRequestSchema,
} from '../modules/drivers/schemas/adminDriver.schema.js';
import {
  adminVehicleListRequestSchema,
  adminVehicleReviewRequestSchema,
} from '../modules/vehicles/schemas/adminVehicle.schema.js';

const validId = '507f1f77bcf86cd799439011';

test('driver rejection accepts an omitted or empty optional reason', () => {
  const noReason = adminDriverReviewRequestSchema.parse({
    body: { decision: 'REJECT' },
    params: { id: validId },
  });
  const emptyReason = adminDriverReviewRequestSchema.parse({
    body: { decision: 'REJECT', rejectionReason: '   ' },
    params: { id: validId },
  });

  assert.equal(noReason.body.rejectionReason, undefined);
  assert.equal(emptyReason.body.rejectionReason, undefined);
});

test('driver rejection trims and retains a supplied reason', () => {
  const result = adminDriverReviewRequestSchema.parse({
    body: { decision: 'REJECT', rejectionReason: '  Invalid licence  ' },
    params: { id: validId },
  });

  assert.equal(result.body.rejectionReason, 'Invalid licence');
});

test('vehicle rejection accepts an omitted optional reason', () => {
  const result = adminVehicleReviewRequestSchema.parse({
    body: { decision: 'REJECT' },
    params: { id: validId },
  });

  assert.equal(result.body.rejectionReason, undefined);
});

test('vehicle rejection trims and retains a supplied reason', () => {
  const result = adminVehicleReviewRequestSchema.parse({
    body: { decision: 'REJECT', rejectionReason: '  Missing RC  ' },
    params: { id: validId },
  });

  assert.equal(result.body.rejectionReason, 'Missing RC');
});

test('admin list queries validate filters and pagination', () => {
  const driverQuery = adminDriverListRequestSchema.parse({
    query: {
      page: '2',
      limit: '10',
      search: '  Chris ',
      status: 'PENDING',
      fromDate: '2026-01-01',
      toDate: '2026-01-31',
    },
  });
  const vehicleQuery = adminVehicleListRequestSchema.parse({
    query: {
      page: '1',
      limit: '20',
      vehicleType: 'CAR',
      ownershipType: 'RENTAL',
    },
  });

  assert.equal(driverQuery.query.page, 2);
  assert.equal(driverQuery.query.search, 'Chris');
  assert.equal(vehicleQuery.query.vehicleType, 'CAR');
  assert.equal(vehicleQuery.query.ownershipType, 'RENTAL');
});

test('admin list query rejects invalid date ranges and object ids', () => {
  assert.equal(
    adminDriverListRequestSchema.safeParse({
      query: { fromDate: '2026-02-01', toDate: '2026-01-01' },
    }).success,
    false,
  );
  assert.equal(
    adminVehicleReviewRequestSchema.safeParse({
      body: { decision: 'APPROVE' },
      params: { id: 'invalid' },
    }).success,
    false,
  );
});
