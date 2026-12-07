import { AppError } from '../../../shared/errors/AppError.js';
import { vehicleCatalogRepository } from '../repositories/vehicleCatalog.repository.js';
import type {
  IVehicleCatalog,
  VehicleType,
} from '../types/vehicleCatalog.types.js';

type CatalogFields = Pick<
  IVehicleCatalog,
  'type' | 'make' | 'model' | 'max_seats'
>;

function toCatalogEntry(
  entry: IVehicleCatalog & { _id?: { toString(): string } },
) {
  return {
    id: entry._id?.toString(),
    type: entry.type,
    make: entry.make,
    model: entry.model,
    max_seats: entry.max_seats,
    is_active: entry.is_active,
    deactivation_reason: entry.deactivation_reason,
    created_at: entry.created_at,
    updated_at: entry.updated_at,
  };
}

export class VehicleCatalogService {
  constructor(private readonly repository = vehicleCatalogRepository) {}

  async listActive(type?: VehicleType) {
    const entries = await this.repository.listActive(type);
    return entries.map(toCatalogEntry);
  }

  async listAll() {
    const entries = await this.repository.listAll();
    return entries.map(toCatalogEntry);
  }

  async create(input: CatalogFields) {
    const duplicate = await this.repository.findDuplicate(
      input.type,
      input.make,
      input.model,
    );
    if (duplicate) {
      throw new AppError('This vehicle make and model already exists', 409);
    }
    return toCatalogEntry(await this.repository.create(input));
  }

  async update(
    catalogId: string,
    input: Partial<Pick<CatalogFields, 'make' | 'model' | 'max_seats'>>,
  ) {
    const existing = await this.repository.findById(catalogId);
    if (!existing) throw new AppError('Vehicle catalogue entry not found', 404);
    const make = input.make ?? existing.make;
    const model = input.model ?? existing.model;
    const duplicate = await this.repository.findDuplicate(
      existing.type,
      make,
      model,
      catalogId,
    );
    if (duplicate) {
      throw new AppError('This vehicle make and model already exists', 409);
    }
    const updated = await this.repository.update(catalogId, input);
    if (!updated) throw new AppError('Vehicle catalogue entry not found', 404);
    return toCatalogEntry(updated);
  }

  async deactivate(catalogId: string, reason: string) {
    const updated = await this.repository.deactivate(catalogId, reason);
    if (updated) return toCatalogEntry(updated);
    const existing = await this.repository.findById(catalogId);
    if (!existing) throw new AppError('Vehicle catalogue entry not found', 404);
    throw new AppError('Vehicle catalogue entry is already inactive', 409);
  }
}

export const vehicleCatalogService = new VehicleCatalogService();
