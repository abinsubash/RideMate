import { Types } from 'mongoose';

import { AppError } from '../../../../shared/errors/AppError.js';
import { refreshTokenService } from '../../../auth/services/refreshToken.service.js';
import { MAX_SUSPENSION_HOURS } from '../../constants/userSuspension.constants.js';
import { userRepository } from '../../repositories/user.repository.js';
import { userSuspensionRepository } from '../../repositories/userSuspension.repository.js';
import type { AdminUserSuspendBody } from '../../schemas/adminUser.schema.js';
import type { SuspensionDurationUnit } from '../../types/userSuspension.types.js';

type UserDocument = Awaited<ReturnType<typeof userRepository.findById>>;

export interface UserSuspensionServiceDependencies {
  users: Pick<
    typeof userRepository,
    | 'findById'
    | 'suspendIfActive'
    | 'activateSuspension'
    | 'activateLegacySuspension'
    | 'activateExpiredSuspension'
  >;
  suspensions: Pick<
    typeof userSuspensionRepository,
    | 'createPending'
    | 'createLegacyReactivation'
    | 'findById'
    | 'activatePending'
    | 'cancelPending'
    | 'expireIfDue'
    | 'liftManually'
  >;
  refreshTokens: Pick<typeof refreshTokenService, 'revokeAll'>;
}

export function calculateSuspensionUntil(
  start: Date,
  durationValue: number,
  durationUnit: SuspensionDurationUnit,
): Date {
  const durationMs =
    durationValue *
    (durationUnit === 'DAYS' ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000);
  return new Date(start.getTime() + durationMs);
}

export class UserSuspensionService {
  constructor(
    private readonly dependencies: UserSuspensionServiceDependencies,
  ) {}

  async resolveCurrentUser(userId: string): Promise<UserDocument> {
    const user = await this.dependencies.users.findById(userId);
    if (!user || user.status !== 'SUSPENDED') return user;

    let sessionsRevoked = false;
    const revokeSessions = async () => {
      if (sessionsRevoked) return;
      await this.dependencies.refreshTokens.revokeAll(userId);
      sessionsRevoked = true;
    };

    const suspensionId = user.active_suspension_id?.toString();
    let suspension = suspensionId
      ? await this.dependencies.suspensions.findById(suspensionId)
      : null;

    if (suspension?.status === 'PENDING' && suspensionId) {
      await this.dependencies.suspensions.activatePending(suspensionId);
      suspension = await this.dependencies.suspensions.findById(suspensionId);
    }

    const now = new Date();
    const isExpired = Boolean(
      user.suspension_until && user.suspension_until <= now,
    );
    if (isExpired && suspension?.status === 'ACTIVE' && suspensionId) {
      await revokeSessions();
      await this.dependencies.suspensions.expireIfDue(suspensionId, now);
      suspension = await this.dependencies.suspensions.findById(suspensionId);
    } else if (isExpired && !suspensionId) {
      await revokeSessions();
      return (
        (await this.dependencies.users.activateExpiredSuspension(
          userId,
          undefined,
          now,
        )) ?? this.dependencies.users.findById(userId)
      );
    } else if (isExpired && suspensionId && !suspension) {
      await revokeSessions();
      return (
        (await this.dependencies.users.activateExpiredSuspension(
          userId,
          suspensionId,
          now,
        )) ?? this.dependencies.users.findById(userId)
      );
    }

    if (
      suspensionId &&
      suspension &&
      suspension.status !== 'ACTIVE' &&
      suspension.status !== 'PENDING'
    ) {
      await revokeSessions();
      return (
        (await this.dependencies.users.activateSuspension(
          userId,
          suspensionId,
        )) ?? this.dependencies.users.findById(userId)
      );
    }

    return user;
  }

  async requireActiveUser(userId: string) {
    const user = await this.resolveCurrentUser(userId);
    if (!user || user.status === 'DELETED' || user.deleted_at) {
      throw new AppError('Account is unavailable', 401);
    }
    if (user.status === 'SUSPENDED') {
      const expiry = user.suspension_until
        ? ` until ${user.suspension_until.toISOString()}`
        : '';
      throw new AppError(`Your account is suspended${expiry}.`, 403);
    }
    if (user.status !== 'ACTIVE') {
      throw new AppError('Your account is not active', 403);
    }
    return user;
  }

  async suspend(adminId: string, userId: string, input: AdminUserSuspendBody) {
    if (adminId === userId) {
      throw new AppError('You cannot suspend your own account', 403);
    }

    const user = await this.resolveCurrentUser(userId);
    if (!user || user.status === 'DELETED' || user.deleted_at) {
      throw new AppError('User not found', 404);
    }
    if (user.roles.includes('ADMIN')) {
      throw new AppError(
        'Administrator accounts cannot be suspended here',
        403,
      );
    }
    if (user.status !== 'ACTIVE') {
      throw new AppError('This account is already suspended', 409);
    }

    const start = new Date();
    const durationHours =
      input.durationValue * (input.durationUnit === 'DAYS' ? 24 : 1);
    if (durationHours < 1 || durationHours > MAX_SUSPENSION_HOURS) {
      throw new AppError(
        'Suspension duration is outside the allowed range',
        400,
      );
    }
    const suspensionId = new Types.ObjectId().toString();
    const suspensionUntil = calculateSuspensionUntil(
      start,
      input.durationValue,
      input.durationUnit,
    );

    await this.dependencies.suspensions.createPending({
      id: suspensionId,
      userId,
      adminId,
      suspendedAt: start,
      suspensionUntil,
      durationValue: input.durationValue,
      durationUnit: input.durationUnit,
      reason: input.reason?.trim() || null,
    });

    const suspended = await this.dependencies.users.suspendIfActive(
      userId,
      adminId,
      suspensionId,
      start,
      suspensionUntil,
      input.reason?.trim() || null,
    );
    if (!suspended) {
      await this.dependencies.suspensions.cancelPending(suspensionId);
      throw new AppError('User status changed; reload and try again', 409);
    }

    const history =
      await this.dependencies.suspensions.activatePending(suspensionId);
    if (!history) {
      throw new AppError(
        'The account was suspended, but its audit record could not be finalized',
        500,
      );
    }

    await this.dependencies.refreshTokens.revokeAll(userId);
    return { user: suspended, suspension: history };
  }

  async reactivate(adminId: string, userId: string) {
    let user = await this.resolveCurrentUser(userId);
    if (!user || user.status === 'DELETED' || user.deleted_at) {
      throw new AppError('User not found', 404);
    }
    if (user.status === 'ACTIVE') {
      return { user, suspension: null, alreadyActive: true };
    }
    if (user.status !== 'SUSPENDED') {
      throw new AppError('This account cannot be reactivated', 409);
    }

    const suspensionId = user.active_suspension_id?.toString();
    if (!suspensionId) {
      await this.dependencies.refreshTokens.revokeAll(userId);
      const reactivatedAt = new Date();
      const reactivated =
        await this.dependencies.users.activateLegacySuspension(userId);
      if (!reactivated) {
        user = await this.resolveCurrentUser(userId);
        if (user?.status === 'ACTIVE') {
          return { user, suspension: null, alreadyActive: true };
        }
        throw new AppError(
          'Suspension status changed; reload and try again',
          409,
        );
      }

      const suspension =
        await this.dependencies.suspensions.createLegacyReactivation({
          id: new Types.ObjectId().toString(),
          userId,
          adminId,
          suspendedAt: user.suspended_at ?? null,
          suspensionUntil: user.suspension_until ?? null,
          suspendedBy: user.suspended_by?.toString() ?? null,
          reason: user.suspended_reason ?? null,
          reactivatedAt,
        });
      return { user: reactivated, suspension, alreadyActive: false };
    }

    await this.dependencies.refreshTokens.revokeAll(userId);
    const history = await this.dependencies.suspensions.liftManually(
      suspensionId,
      adminId,
      new Date(),
    );
    if (!history) {
      user = await this.resolveCurrentUser(userId);
      if (user?.status === 'ACTIVE') {
        return { user, suspension: null, alreadyActive: true };
      }
      throw new AppError(
        'Suspension status changed; reload and try again',
        409,
      );
    }

    const reactivated = await this.dependencies.users.activateSuspension(
      userId,
      suspensionId,
    );
    if (!reactivated) {
      user = await this.resolveCurrentUser(userId);
      if (user?.status === 'ACTIVE') {
        return { user, suspension: history, alreadyActive: true };
      }
      throw new AppError(
        'Suspension status changed; reload and try again',
        409,
      );
    }
    return { user: reactivated, suspension: history, alreadyActive: false };
  }
}

export const userSuspensionService = new UserSuspensionService({
  users: userRepository,
  suspensions: userSuspensionRepository,
  refreshTokens: refreshTokenService,
});
