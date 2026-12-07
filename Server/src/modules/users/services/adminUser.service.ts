import { AppError } from '../../../shared/errors/AppError.js';
import { getProfileImageUrl } from '../utils/profileImageUrl.js';
import { adminUserRepository } from '../repositories/adminUser.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { userSuspensionRepository } from '../repositories/userSuspension.repository.js';
import { userSuspensionService } from './suspension/userSuspension.service.js';
import type {
  AdminUserListQuery,
  AdminUserSuspendBody,
} from '../schemas/adminUser.schema.js';

function isAvailableUser(
  user: Awaited<ReturnType<typeof userRepository.findById>>,
): user is NonNullable<typeof user> {
  return Boolean(user && user.status !== 'DELETED' && !user.deleted_at);
}

function toReviewer(
  user: {
    _id: { toString(): string };
    name: string;
  } | null,
) {
  return user ? { id: user._id.toString(), name: user.name } : null;
}

function toListItem(
  user: NonNullable<Awaited<ReturnType<typeof userRepository.findById>>>,
) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    avatar_url: getProfileImageUrl(user),
    roles: user.roles,
    current_role: user.current_role,
    status: user.status,
    suspension_until:
      user.status === 'SUSPENDED'
        ? (user.suspension_until?.toISOString() ?? null)
        : null,
    created_at: user.created_at.toISOString(),
  };
}

export const adminUserService = {
  list: async (query: AdminUserListQuery) => {
    const now = new Date();
    const [page, total, statistics] = await Promise.all([
      adminUserRepository.findUsers(query, now),
      adminUserRepository.countUsers(query, now),
      adminUserRepository.getStatistics(now),
    ]);

    const users = await Promise.all(
      page.map(async (row) => {
        const user = await userSuspensionService.resolveCurrentUser(
          row._id.toString(),
        );
        return isAvailableUser(user) ? toListItem(user) : null;
      }),
    );

    return {
      users: users.filter((user) => user !== null),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
      statistics,
    };
  },

  getDetails: async (userId: string) => {
    const user = await userSuspensionService.resolveCurrentUser(userId);
    if (!isAvailableUser(user)) throw new AppError('User not found', 404);

    const activeSuspensionId = user.active_suspension_id?.toString();
    const [activeSuspension, suspendedBy] = await Promise.all([
      user.status === 'SUSPENDED' && activeSuspensionId
        ? userSuspensionRepository.findById(activeSuspensionId)
        : null,
      user.suspended_by
        ? userRepository.findById(user.suspended_by.toString())
        : null,
    ]);
    const suspendedById =
      user.suspended_by?.toString() ??
      activeSuspension?.suspended_by?.toString();
    const suspensionActor =
      suspendedBy ??
      (suspendedById ? await userRepository.findById(suspendedById) : null);

    return {
      profile: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone ?? null,
        avatar_url: getProfileImageUrl(user),
      },
      account: {
        status: user.status,
        current_role: user.current_role,
        roles: user.roles,
        email_verified: user.email_verified,
        phone_verified: user.phone_verified,
        created_at: user.created_at.toISOString(),
        updated_at: user.updated_at.toISOString(),
      },
      current_suspension:
        user.status === 'SUSPENDED'
          ? {
              id: activeSuspension?._id.toString() ?? activeSuspensionId ?? '',
              suspended_at:
                activeSuspension?.suspended_at?.toISOString() ??
                user.suspended_at?.toISOString() ??
                null,
              suspension_until:
                activeSuspension?.suspension_until?.toISOString() ??
                user.suspension_until?.toISOString() ??
                null,
              reason: activeSuspension?.reason ?? user.suspended_reason ?? null,
              suspended_by: toReviewer(suspensionActor),
            }
          : null,
    };
  },

  history: async (userId: string, page: number, limit: number) => {
    const user = await userSuspensionService.resolveCurrentUser(userId);
    if (!isAvailableUser(user)) throw new AppError('User not found', 404);

    const [records, total] = await userSuspensionRepository.findForUser(
      userId,
      page,
      limit,
    );
    const reviewerIds = [
      ...new Set(
        records.flatMap((record) => [
          ...(record.suspended_by ? [record.suspended_by.toString()] : []),
          ...(record.reactivated_by ? [record.reactivated_by.toString()] : []),
        ]),
      ),
    ];
    const reviewers = await userRepository.findByIds(reviewerIds);
    const reviewersById = new Map(
      reviewers.map((reviewer) => [reviewer._id.toString(), reviewer]),
    );

    return {
      items: records.map((record) => ({
        id: record._id.toString(),
        suspended_at: record.suspended_at?.toISOString() ?? null,
        suspension_until: record.suspension_until?.toISOString() ?? null,
        duration_value: record.duration_value ?? null,
        duration_unit: record.duration_unit ?? null,
        reason: record.reason ?? null,
        status: record.status,
        suspended_by: toReviewer(
          record.suspended_by
            ? (reviewersById.get(record.suspended_by.toString()) ?? null)
            : null,
        ),
        reactivated_at: record.reactivated_at?.toISOString() ?? null,
        reactivated_by: record.reactivated_by
          ? toReviewer(
              reviewersById.get(record.reactivated_by.toString()) ?? null,
            )
          : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  suspend: async (
    adminId: string,
    userId: string,
    input: AdminUserSuspendBody,
  ) => {
    await userSuspensionService.suspend(adminId, userId, input);
    return adminUserService.getDetails(userId);
  },

  reactivate: async (adminId: string, userId: string) => {
    const result = await userSuspensionService.reactivate(adminId, userId);
    return {
      user: await adminUserService.getDetails(userId),
      alreadyActive: result.alreadyActive,
    };
  },
};
