import type { RequestHandler } from 'express';

import { vehicleCatalogService } from '../services/vehicleCatalog.service.js';
import type { VehicleType } from '../types/vehicleCatalog.types.js';

export const vehicleCatalogController = {
  listActive: (async (_req, res) => {
    const type = res.locals.validated?.query as
      { type?: VehicleType } | undefined;
    const entries = await vehicleCatalogService.listActive(type?.type);
    res.status(200).json({
      success: true,
      message: 'Vehicle catalogue fetched successfully',
      data: { items: entries },
    });
  }) satisfies RequestHandler,

  listAll: (async (_req, res) => {
    const entries = await vehicleCatalogService.listAll();
    res.status(200).json({
      success: true,
      message: 'Vehicle catalogue fetched successfully',
      data: { items: entries },
    });
  }) satisfies RequestHandler,

  create: (async (req, res) => {
    const entry = await vehicleCatalogService.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Vehicle catalogue entry created',
      data: { entry },
    });
  }) satisfies RequestHandler,

  update: (async (req, res) => {
    const entry = await vehicleCatalogService.update(
      (res.locals.validated?.params as { id: string }).id,
      req.body,
    );
    res.status(200).json({
      success: true,
      message: 'Vehicle catalogue entry updated',
      data: { entry },
    });
  }) satisfies RequestHandler,

  deactivate: (async (req, res) => {
    const entry = await vehicleCatalogService.deactivate(
      (res.locals.validated?.params as { id: string }).id,
      req.body.deactivation_reason,
    );
    res.status(200).json({
      success: true,
      message: 'Vehicle catalogue entry deactivated',
      data: { entry },
    });
  }) satisfies RequestHandler,
};
