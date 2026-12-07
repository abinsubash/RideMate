import type { RequestHandler } from 'express';

import { driverService } from '../services/driver.composition.js';
import type {
  AdminDriverListQuery,
  AdminDriverReviewBody,
} from '../schemas/adminDriver.schema.js';

export const adminDriverController = {
  listApplications: (async (req, res) => {
    const query = res.locals.validated?.query as AdminDriverListQuery;
    const result = await driverService.listApplications(query);
    res.status(200).json({
      success: true,
      message: 'Driver applications fetched successfully',
      data: result,
    });
  }) satisfies RequestHandler,

  getApplication: (async (req, res) => {
    const application = await driverService.getApplicationForAdmin(
      (res.locals.validated?.params as { id: string }).id,
    );
    res.status(200).json({
      success: true,
      message: 'Driver application fetched successfully',
      data: { application },
    });
  }) satisfies RequestHandler,

  reviewApplication: (async (req, res) => {
    const { decision, rejectionReason } = req.body as AdminDriverReviewBody;
    const status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    const application = await driverService.reviewApplication(
      (res.locals.validated?.params as { id: string }).id,
      req.user!.userId,
      status,
      rejectionReason,
    );
    res.status(200).json({
      success: true,
      message: `Driver application ${status.toLowerCase()}`,
      data: { application },
    });
  }) satisfies RequestHandler,
};
