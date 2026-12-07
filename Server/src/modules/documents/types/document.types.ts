import type { Types } from 'mongoose';

export const DOCUMENT_TYPES = [
  'LICENCE',
  'RC',
  'INSURANCE',
  'PUC',
  'RENTAL_AGREEMENT',
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'REPLACED',
] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export interface IDocument {
  user_id: Types.ObjectId;
  vehicle_id: Types.ObjectId | null;
  type: DocumentType;
  storage_key: string;
  original_filename: string;
  mime_type: 'application/pdf' | 'image/jpeg' | 'image/png';
  size_bytes: number;
  status: DocumentStatus;
  expires_at?: Date;
  rejection_reason?: string;
  reviewed_by?: Types.ObjectId;
  reviewed_at?: Date;
  submitted_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface DocumentFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}
