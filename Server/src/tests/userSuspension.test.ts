import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  adminUserListRequestSchema,
  adminUserSuspendRequestSchema,
} from '../modules/users/schemas/adminUser.schema.js';
import {
  calculateSuspensionUntil,
  UserSuspensionService,
} from '../modules/users/services/suspension/userSuspension.service.js';
import { User } from '../modules/users/models/user.model.js';
import { UserSuspension } from '../modules/users/models/userSuspension.model.js';
import { Types } from 'mongoose';

const userId = '507f1f77bcf86cd799439011';

test('admin user list accepts supported filters and applies pagination defaults', () => {
  const result = adminUserListRequestSchema.parse({
    query: {
      role: 'DRIVER',
      suspensionStatus: 'PREVIOUSLY_SUSPENDED',
    },
  });

  assert.equal(result.query.page, 1);
  assert.equal(result.query.limit, 20);
  assert.equal(result.query.role, 'DRIVER');
  assert.equal(result.query.suspensionStatus, 'PREVIOUSLY_SUSPENDED');
});

test('suspension reason is optional, trimmed, and empty values become null', () => {
  const omitted = adminUserSuspendRequestSchema.parse({
    params: { userId },
    body: { durationValue: 7, durationUnit: 'DAYS' },
  });
  const empty = adminUserSuspendRequestSchema.parse({
    params: { userId },
    body: { durationValue: 7, durationUnit: 'DAYS', reason: '  ' },
  });
  const supplied = adminUserSuspendRequestSchema.parse({
    params: { userId },
    body: {
      durationValue: 7,
      durationUnit: 'DAYS',
      reason: '  repeated policy violations  ',
    },
  });

  assert.equal(omitted.body.reason, undefined);
  assert.equal(empty.body.reason, null);
  assert.equal(supplied.body.reason, 'repeated policy violations');
});

test('suspension duration rejects zero, fractional, and excessive values', () => {
  for (const body of [
    { durationValue: 0, durationUnit: 'HOURS' },
    { durationValue: -1, durationUnit: 'DAYS' },
    { durationValue: 1.5, durationUnit: 'HOURS' },
    { durationValue: 91, durationUnit: 'DAYS' },
  ]) {
    assert.equal(
      adminUserSuspendRequestSchema.safeParse({
        params: { userId },
        body,
      }).success,
      false,
    );
  }
});

test('suspension expiry is calculated from the selected duration unit', () => {
  const start = new Date('2026-12-07T10:00:00.000Z');

  assert.equal(
    calculateSuspensionUntil(start, 6, 'HOURS').toISOString(),
    '2026-12-07T16:00:00.000Z',
  );
  assert.equal(
    calculateSuspensionUntil(start, 3, 'DAYS').toISOString(),
    '2026-12-10T10:00:00.000Z',
  );
});

test('expired suspension is finalized, recorded, and its sessions are revoked', async () => {
  const suspensionId = new Types.ObjectId();
  const suspendedUserId = new Types.ObjectId();
  const userState = {
    status: 'SUSPENDED' as 'SUSPENDED' | 'ACTIVE',
  };
  let historyStatus: 'ACTIVE' | 'EXPIRED' = 'ACTIVE';
  let revokeCount = 0;
  const now = new Date();
  const expiredAt = new Date(now.getTime() - 1000);

  const makeUser = () =>
    new User({
      _id: suspendedUserId,
      name: 'Test User',
      email: 'user@example.com',
      roles: ['PASSENGER'],
      current_role: 'PASSENGER',
      email_verified: true,
      phone_verified: false,
      terms_accepted_at: now,
      status: userState.status,
      suspension_until: expiredAt,
      active_suspension_id: suspensionId,
      passenger_rating_avg: 0,
      passenger_rating_count: 0,
      passenger_penalty_due: 0,
      penalty_due: 0,
      notification_prefs: {
        bookings: true,
        requests: true,
        system: true,
      },
    });

  const makeHistory = () =>
    new UserSuspension({
      _id: suspensionId,
      user_id: suspendedUserId,
      suspended_by: new Types.ObjectId(),
      suspended_at: expiredAt,
      suspension_until: expiredAt,
      duration_value: 1,
      duration_unit: 'HOURS',
      status: historyStatus,
    });

  const service = new UserSuspensionService({
    users: {
      findById: async () => makeUser(),
      suspendIfActive: async () => null,
      activateSuspension: async () => {
        userState.status = 'ACTIVE';
        return makeUser();
      },
      activateLegacySuspension: async () => {
        userState.status = 'ACTIVE';
        return makeUser();
      },
      activateExpiredSuspension: async () => {
        userState.status = 'ACTIVE';
        return makeUser();
      },
    },
    suspensions: {
      createPending: async () => makeHistory(),
      createLegacyReactivation: async () => makeHistory(),
      findById: async () => makeHistory(),
      activatePending: async () => null,
      cancelPending: async () => null,
      expireIfDue: async () => {
        historyStatus = 'EXPIRED';
        return makeHistory();
      },
      liftManually: async () => null,
    },
    refreshTokens: {
      revokeAll: async () => {
        revokeCount += 1;
      },
    },
  });

  const user = await service.resolveCurrentUser(suspendedUserId.toString());

  assert.equal(user?.status, 'ACTIVE');
  assert.equal(historyStatus, 'EXPIRED');
  assert.equal(revokeCount, 1);
});

test('legacy suspended users can be reactivated with an audit record', async () => {
  const userId = new Types.ObjectId();
  const adminId = new Types.ObjectId();
  const suspendedAt = new Date('2025-01-01T10:00:00.000Z');
  const suspensionUntil = new Date('2025-01-02T10:00:00.000Z');
  const suspendedBy = new Types.ObjectId();
  let status: 'SUSPENDED' | 'ACTIVE' = 'SUSPENDED';
  let historyInput:
    | {
        id: string;
        userId: string;
        adminId: string;
        suspendedAt: Date | null;
        suspensionUntil: Date | null;
        suspendedBy: string | null;
        reason: string | null;
        reactivatedAt: Date;
      }
    | undefined;

  const makeUser = () =>
    new User({
      _id: userId,
      name: 'Legacy User',
      email: 'legacy@example.com',
      roles: ['PASSENGER'],
      current_role: 'PASSENGER',
      status,
      suspended_at: suspendedAt,
      suspension_until: suspensionUntil,
      suspended_by: suspendedBy,
    });

  const service = new UserSuspensionService({
    users: {
      findById: async () => makeUser(),
      suspendIfActive: async () => null,
      activateSuspension: async () => null,
      activateLegacySuspension: async () => {
        status = 'ACTIVE';
        return makeUser();
      },
      activateExpiredSuspension: async () => null,
    },
    suspensions: {
      createPending: async () => {
        throw new Error('Not expected');
      },
      createLegacyReactivation: async (input) => {
        historyInput = input;
        return new UserSuspension({
          _id: new Types.ObjectId(input.id),
          user_id: userId,
          status: 'MANUALLY_LIFTED',
        });
      },
      findById: async () => null,
      activatePending: async () => null,
      cancelPending: async () => null,
      expireIfDue: async () => null,
      liftManually: async () => null,
    },
    refreshTokens: { revokeAll: async () => {} },
  });

  const result = await service.reactivate(
    adminId.toString(),
    userId.toString(),
  );

  assert.equal(result.user.status, 'ACTIVE');
  assert.equal(result.alreadyActive, false);
  assert.equal(result.suspension?.status, 'MANUALLY_LIFTED');
  assert.ok(historyInput);
  assert.equal(historyInput.id, result.suspension?._id.toString());
  assert.equal(historyInput.userId, userId.toString());
  assert.equal(historyInput.adminId, adminId.toString());
  assert.equal(historyInput.suspendedAt, suspendedAt);
  assert.equal(historyInput.suspensionUntil, suspensionUntil);
  assert.equal(historyInput.suspendedBy, suspendedBy.toString());
  assert.equal(historyInput.reason, null);
  assert.ok(historyInput.reactivatedAt instanceof Date);
});
