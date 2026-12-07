import type { RequestHandler } from 'express';

import { driverService } from '../services/driver.composition.js';
import type {
  DriverDraftInput,
  DriverApplicationRequest,
} from '../schemas/driver.schema.js';

export const driverController = {
  saveDraft: (async (req, res) => {
    await driverService.saveDraft(
      req.user!.userId,
      req.body as DriverDraftInput,
      req.file,
    );
    const application = await driverService.getMyApplication(req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Driver application draft saved',
      data: { application },
    });
  }) satisfies RequestHandler,

  submitApplication: (async (req, res) => {
    await driverService.submitApplication(
      req.user!.userId,
      req.body as DriverApplicationRequest,
      req.file,
    );
    const application = await driverService.getMyApplication(req.user!.userId);
    res.status(201).json({
      success: true,
      message: 'Driver application submitted for review',
      data: { application },
    });
  }) satisfies RequestHandler,

  getMyApplication: (async (req, res) => {
    const application = await driverService.getMyApplication(req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Driver application fetched successfully',
      data: { application },
    });
  }) satisfies RequestHandler,

  resubmitApplication: (async (req, res) => {
    await driverService.resubmitRejectedApplication(
      req.user!.userId,
      req.body as DriverApplicationRequest,
      req.file,
    );
    const application = await driverService.getMyApplication(req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Corrected driver application resubmitted for review',
      data: { application },
    });
  }) satisfies RequestHandler,

  setAvailability: (async (req, res) => {
    const result = await driverService.setAvailability(
      req.user!.userId,
      req.body.is_active as boolean,
    );
    res.status(200).json({
      success: true,
      message: 'Driver availability updated',
      data: { driver: result },
    });
  }) satisfies RequestHandler,
};
