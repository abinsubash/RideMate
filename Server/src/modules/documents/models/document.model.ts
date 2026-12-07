import { Schema, model } from 'mongoose';

import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../types/document.types.js';
import type { IDocument } from '../types/document.types.js';

const documentSchema = new Schema<IDocument>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicle_id: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: DOCUMENT_TYPES,
      required: true,
    },
    storage_key: {
      type: String,
      required: true,
      select: false,
    },
    original_filename: {
      type: String,
      required: true,
      maxlength: 255,
    },
    mime_type: {
      type: String,
      enum: ['application/pdf', 'image/jpeg', 'image/png'],
      required: true,
    },
    size_bytes: {
      type: Number,
      required: true,
      min: 1,
      max: 5 * 1024 * 1024,
    },
    status: {
      type: String,
      enum: DOCUMENT_STATUSES,
      default: 'PENDING',
      required: true,
    },
    expires_at: Date,
    rejection_reason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    reviewed_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewed_at: Date,
    submitted_at: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false,
  },
);

documentSchema.index({ user_id: 1, vehicle_id: 1, type: 1, status: 1 });
documentSchema.index({ status: 1, submitted_at: 1 });

export const Document = model<IDocument>(
  'Document',
  documentSchema,
  'documents',
);
