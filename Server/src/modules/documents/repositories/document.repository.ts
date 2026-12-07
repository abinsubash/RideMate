import { Types } from 'mongoose';

import { Document } from '../models/document.model.js';
import type {
  DocumentStatus,
  DocumentType,
  IDocument,
} from '../types/document.types.js';

interface CreateDocumentInput {
  user_id: string;
  vehicle_id: string | null;
  type: DocumentType;
  storage_key: string;
  original_filename: string;
  mime_type: IDocument['mime_type'];
  size_bytes: number;
  expires_at?: Date;
}

export const documentRepository = {
  create: (input: CreateDocumentInput) =>
    Document.create({
      ...input,
      user_id: new Types.ObjectId(input.user_id),
      vehicle_id: input.vehicle_id
        ? new Types.ObjectId(input.vehicle_id)
        : null,
      submitted_at: new Date(),
    }),

  findById: (documentId: string) =>
    Document.findById(documentId).select('+storage_key').exec(),

  findByIdForUser: (documentId: string, userId: string) =>
    Document.findOne({
      _id: documentId,
      user_id: userId,
    })
      .select('+storage_key')
      .exec(),

  findCurrentByVehicle: (vehicleId: string) =>
    Document.find({
      vehicle_id: vehicleId,
      status: { $ne: 'REPLACED' },
    })
      .sort({ submitted_at: -1 })
      .exec(),

  updateReviewIfPending: (
    documentId: string,
    status: Extract<DocumentStatus, 'APPROVED' | 'REJECTED'>,
    reviewedBy: string,
    rejectionReason?: string,
  ) =>
    Document.findOneAndUpdate(
      { _id: documentId, status: 'PENDING' },
      {
        $set: {
          status,
          reviewed_by: new Types.ObjectId(reviewedBy),
          reviewed_at: new Date(),
          ...(status === 'REJECTED' && rejectionReason
            ? { rejection_reason: rejectionReason }
            : {}),
        },
        ...(status === 'APPROVED' || !rejectionReason
          ? { $unset: { rejection_reason: 1 } }
          : {}),
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  markReplaced: (documentId: string) =>
    Document.findByIdAndUpdate(
      documentId,
      {
        $set: {
          status: 'REPLACED',
        },
        $unset: { rejection_reason: 1 },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  updateDraftExpiry: (
    documentId: string,
    userId: string,
    vehicleId: string | null,
    expiresAt: Date | null,
  ) =>
    Document.findOneAndUpdate(
      {
        _id: documentId,
        user_id: new Types.ObjectId(userId),
        vehicle_id: vehicleId ? new Types.ObjectId(vehicleId) : null,
        status: 'PENDING',
      },
      expiresAt
        ? { $set: { expires_at: expiresAt } }
        : { $unset: { expires_at: 1 } },
      { returnDocument: 'after', runValidators: true },
    ).exec(),

  deleteById: (documentId: string) => Document.findByIdAndDelete(documentId),
};
