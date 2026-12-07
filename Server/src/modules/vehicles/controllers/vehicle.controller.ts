import type { RequestHandler } from 'express';

import { getUploadedFile } from '../../../shared/middleware/documentUpload.middleware.js';
import { vehicleService } from '../services/vehicle.composition.js';
import type {
  VehicleRequestBody,
  VehicleDraftRequestBody,
} from '../schemas/vehicle.schema.js';
import type { VehicleAvailabilityRequestBody } from '../schemas/vehicle.schema.js';
import type {
  AdminVehicleListQuery,
  AdminVehicleReviewBody,
} from '../schemas/adminVehicle.schema.js';

function getId(res: Parameters<RequestHandler>[1]): string {
  return (res.locals.validated?.params as { id: string }).id;
}

function getFiles(req: Parameters<RequestHandler>[0]) {
  return {
    rc_document: getUploadedFile(req.files, 'rc_document'),
    insurance_document: getUploadedFile(req.files, 'insurance_document'),
    puc_document: getUploadedFile(req.files, 'puc_document'),
    rental_agreement_document: getUploadedFile(
      req.files,
      'rental_agreement_document',
    ),
  };
}

export const vehicleController = {
  saveDraft: (async (req, res) => {
    const params = res.locals.validated?.params as { id?: string } | undefined;
    const vehicle = await vehicleService.saveDraft(
      req.user!.userId,
      params?.id,
      req.body as VehicleDraftRequestBody,
      getFiles(req),
    );
    res.status(200).json({
      success: true,
      message: 'Vehicle draft saved',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  submitDraft: (async (req, res) => {
    const vehicle = await vehicleService.submitDraft(
      getId(res),
      req.user!.userId,
      req.body as VehicleRequestBody,
      getFiles(req),
    );
    res.status(201).json({
      success: true,
      message: 'Vehicle submitted for review',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  create: (async (req, res) => {
    const vehicle = await vehicleService.create(
      req.user!.userId,
      req.body as VehicleRequestBody,
      getFiles(req),
    );
    res.status(201).json({
      success: true,
      message: 'Vehicle submitted for review',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  listMine: (async (req, res) => {
    const vehicles = await vehicleService.listMine(req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Vehicles fetched successfully',
      data: { items: vehicles },
    });
  }) satisfies RequestHandler,

  getMine: (async (req, res) => {
    const vehicle = await vehicleService.getMine(getId(res), req.user!.userId);
    res.status(200).json({
      success: true,
      message: 'Vehicle fetched successfully',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  setAvailability: (async (req, res) => {
    const { is_active: isActive } = req.body as VehicleAvailabilityRequestBody;
    const vehicle = await vehicleService.setAvailability(
      getId(res),
      req.user!.userId,
      isActive,
    );
    res.status(200).json({
      success: true,
      message: 'Vehicle availability updated successfully',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  resubmit: (async (req, res) => {
    const vehicle = await vehicleService.resubmitRejected(
      getId(res),
      req.user!.userId,
      req.body as VehicleRequestBody,
      getFiles(req),
    );
    res.status(200).json({
      success: true,
      message: 'Corrected vehicle resubmitted for review',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  listForAdmin: (async (_req, res) => {
    const query = res.locals.validated?.query as AdminVehicleListQuery;
    const result = await vehicleService.listForAdmin(query);
    res.status(200).json({
      success: true,
      message: 'Vehicle submissions fetched successfully',
      data: result,
    });
  }) satisfies RequestHandler,

  getForAdmin: (async (_req, res) => {
    const vehicle = await vehicleService.getForAdmin(getId(res));
    res.status(200).json({
      success: true,
      message: 'Vehicle submission fetched successfully',
      data: { vehicle },
    });
  }) satisfies RequestHandler,

  review: (async (req, res) => {
    const { decision, rejectionReason } = req.body as AdminVehicleReviewBody;
    const status = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
    const vehicle = await vehicleService.review(
      getId(res),
      req.user!.userId,
      status,
      rejectionReason,
    );
    res.status(200).json({
      success: true,
      message: `Vehicle ${status.toLowerCase()}`,
      data: { vehicle },
    });
  }) satisfies RequestHandler,
};
