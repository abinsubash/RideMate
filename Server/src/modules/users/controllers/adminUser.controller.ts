import type { RequestHandler } from 'express';

import { adminUserService } from '../services/adminUser.service.js';
import type {
  AdminUserListQuery,
  AdminUserSuspendBody,
} from '../schemas/adminUser.schema.js';

function getUserId(res: Parameters<RequestHandler>[1]): string {
  return (res.locals.validated?.params as { userId: string }).userId;
}

export const adminUserController = {
  list: (async (_req, res) => {
    const query = res.locals.validated?.query as AdminUserListQuery;
    const result = await adminUserService.list(query);
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: result,
    });
  }) satisfies RequestHandler,

  getDetails: (async (_req, res) => {
    const user = await adminUserService.getDetails(getUserId(res));
    res.status(200).json({
      success: true,
      message: 'User details fetched successfully',
      data: { user },
    });
  }) satisfies RequestHandler,

  history: (async (_req, res) => {
    const query = res.locals.validated?.query as {
      page: number;
      limit: number;
    };
    const result = await adminUserService.history(
      getUserId(res),
      query.page,
      query.limit,
    );
    res.status(200).json({
      success: true,
      message: 'Suspension history fetched successfully',
      data: result,
    });
  }) satisfies RequestHandler,

  suspend: (async (req, res) => {
    const input = req.body as AdminUserSuspendBody;
    const user = await adminUserService.suspend(
      req.user!.userId,
      getUserId(res),
      input,
    );
    res.status(200).json({
      success: true,
      message: 'User suspended successfully',
      data: { user },
    });
  }) satisfies RequestHandler,

  reactivate: (async (req, res) => {
    const result = await adminUserService.reactivate(
      req.user!.userId,
      getUserId(res),
    );
    res.status(200).json({
      success: true,
      message: result.alreadyActive
        ? 'User account is already active'
        : 'User reactivated successfully',
      data: result,
    });
  }) satisfies RequestHandler,
};
