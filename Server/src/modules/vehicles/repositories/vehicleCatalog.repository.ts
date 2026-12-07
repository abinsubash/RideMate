import { Types } from 'mongoose';

import { VehicleCatalog } from '../models/vehicleCatalog.model.js';
import type { VehicleType } from '../types/vehicleCatalog.types.js';

interface CreateCatalogEntryInput {
  type: VehicleType;
  make: string;
  model: string;
  max_seats: number;
}

export const vehicleCatalogRepository = {
  listActive: (type?: VehicleType) =>
    VehicleCatalog.find({
      is_active: true,
      ...(type ? { type } : {}),
    })
      .collation({ locale: 'en', strength: 2 })
      .sort({ type: 1, make: 1, model: 1 })
      .exec(),

  listAll: () =>
    VehicleCatalog.find({}).sort({ type: 1, make: 1, model: 1 }).exec(),

  findActiveById: (catalogId: string) =>
    VehicleCatalog.findOne({
      _id: new Types.ObjectId(catalogId),
      is_active: true,
    }).exec(),

  findById: (catalogId: string) => VehicleCatalog.findById(catalogId).exec(),

  findDuplicate: (
    type: VehicleType,
    make: string,
    model: string,
    excludeId?: string,
  ) =>
    VehicleCatalog.findOne({
      type,
      make,
      model,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
      .collation({ locale: 'en', strength: 2 })
      .exec(),

  create: (input: CreateCatalogEntryInput) =>
    VehicleCatalog.create({
      ...input,
      make: input.make.trim(),
      model: input.model.trim(),
      is_active: true,
      deactivation_reason: undefined,
    }),

  update: (
    catalogId: string,
    fields: Partial<
      Pick<CreateCatalogEntryInput, 'make' | 'model' | 'max_seats'>
    >,
  ) =>
    VehicleCatalog.findByIdAndUpdate(
      catalogId,
      {
        $set: {
          ...fields,
          ...(fields.make ? { make: fields.make.trim() } : {}),
          ...(fields.model ? { model: fields.model.trim() } : {}),
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  deactivate: (catalogId: string, reason: string) =>
    VehicleCatalog.findOneAndUpdate(
      { _id: catalogId, is_active: true },
      {
        $set: { is_active: false, deactivation_reason: reason.trim() },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
};
