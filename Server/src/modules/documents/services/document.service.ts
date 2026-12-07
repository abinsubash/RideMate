import type { ReadStream } from 'node:fs';
import type { Types } from 'mongoose';

import { AppError } from '../../../shared/errors/AppError.js';
import type { PrivateFileStorage } from '../../../infrastructure/storage/fileStorage.js';
import { documentRepository } from '../repositories/document.repository.js';
import type {
  DocumentFile,
  DocumentType,
  IDocument,
} from '../types/document.types.js';

interface SaveDocumentInput {
  userId: string;
  vehicleId: string | null;
  type: DocumentType;
  file: DocumentFile;
  expiresAt?: Date;
}

interface DocumentServiceDependencies {
  storage: PrivateFileStorage;
  createRecord: typeof documentRepository.create;
  deleteRecord: typeof documentRepository.deleteById;
  findById: typeof documentRepository.findById;
  findByIdForUser: typeof documentRepository.findByIdForUser;
  findCurrentByVehicle: typeof documentRepository.findCurrentByVehicle;
  markReplaced: typeof documentRepository.markReplaced;
  updateReviewIfPending: typeof documentRepository.updateReviewIfPending;
  updateDraftExpiry: typeof documentRepository.updateDraftExpiry;
}

const fileSignatures = [
  {
    mimeType: 'image/png',
    extension: 'png',
    matches: (buffer: Buffer) =>
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    mimeType: 'image/jpeg',
    extension: 'jpg',
    matches: (buffer: Buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  {
    mimeType: 'application/pdf',
    extension: 'pdf',
    matches: (buffer: Buffer) =>
      buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-',
  },
] as const;

const maxFileSizeBytes = 5 * 1024 * 1024;

function getVerifiedFileType(file: DocumentFile) {
  if (!Buffer.isBuffer(file.buffer) || file.size < 1) {
    throw new AppError('Uploaded document is empty or invalid', 400);
  }
  if (file.size > maxFileSizeBytes || file.buffer.length > maxFileSizeBytes) {
    throw new AppError('Uploaded file exceeds the 5 MB limit', 413);
  }
  const detected = fileSignatures.find((signature) =>
    signature.matches(file.buffer),
  );
  if (!detected || detected.mimeType !== file.mimetype) {
    throw new AppError(
      'Uploaded file content does not match an allowed document type',
      400,
    );
  }
  return detected;
}

function sanitizeFilename(filename: string): string {
  const safeName = filename
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    ?.replace(/[^A-Za-z0-9._ -]/g, '_')
    .trim()
    .slice(0, 255);
  return safeName || 'document';
}

function toPublicDocument(document: IDocument & { _id: Types.ObjectId }) {
  return {
    id: document._id.toString(),
    vehicle_id: document.vehicle_id?.toString() ?? null,
    type: document.type,
    original_filename: document.original_filename,
    mime_type: document.mime_type,
    size_bytes: document.size_bytes,
    status: document.status,
    reviewed_by: document.reviewed_by?.toString() ?? null,
    expires_at: document.expires_at ?? null,
    rejection_reason: document.rejection_reason ?? null,
    reviewed_at: document.reviewed_at ?? null,
    submitted_at: document.submitted_at,
  };
}

export class DocumentService {
  constructor(private readonly dependencies: DocumentServiceDependencies) {}

  async save(input: SaveDocumentInput) {
    const detected = getVerifiedFileType(input.file);
    const storageKey = await this.dependencies.storage.save(
      input.file.buffer,
      detected.extension,
    );

    try {
      const document = await this.dependencies.createRecord({
        user_id: input.userId,
        vehicle_id: input.vehicleId,
        type: input.type,
        storage_key: storageKey,
        original_filename: sanitizeFilename(input.file.originalname),
        mime_type: detected.mimeType,
        size_bytes: input.file.size,
        ...(input.expiresAt ? { expires_at: input.expiresAt } : {}),
      });
      return document;
    } catch (error) {
      try {
        await this.dependencies.storage.delete(storageKey);
      } catch {
        console.error('Unable to clean up an unlinked private document');
      }
      throw error;
    }
  }

  async findForUser(documentId: string, userId: string) {
    const document = await this.dependencies.findByIdForUser(
      documentId,
      userId,
    );
    if (!document) throw new AppError('Document not found', 404);
    return toPublicDocument(document);
  }

  async findForAdmin(
    documentId: string,
    expected?: {
      userId: string;
      vehicleId: string | null;
      type: DocumentType;
    },
  ) {
    const document = await this.dependencies.findById(documentId);
    if (!document) throw new AppError('Document not found', 404);
    if (
      expected &&
      (document.user_id.toString() !== expected.userId ||
        (document.vehicle_id?.toString() ?? null) !== expected.vehicleId ||
        document.type !== expected.type)
    ) {
      throw new AppError('Document not found', 404);
    }
    return toPublicDocument(document);
  }

  async listForVehicle(vehicleId: string) {
    const documents = await this.dependencies.findCurrentByVehicle(vehicleId);
    return documents.map(toPublicDocument);
  }

  toPublic(document: IDocument & { _id: Types.ObjectId }) {
    return toPublicDocument(document);
  }

  async openForUser(documentId: string, userId: string) {
    const document = await this.dependencies.findByIdForUser(
      documentId,
      userId,
    );
    if (!document) throw new AppError('Document not found', 404);
    return this.openDocument(document);
  }

  async openForAdmin(documentId: string) {
    const document = await this.dependencies.findById(documentId);
    if (!document) throw new AppError('Document not found', 404);
    return this.openDocument(document);
  }

  async deleteUnlinked(documentId: string): Promise<void> {
    const document = await this.dependencies.findById(documentId);
    if (!document) return;
    await this.dependencies.deleteRecord(documentId);
    try {
      await this.dependencies.storage.delete(document.storage_key);
    } catch {
      console.error('Unable to clean up an unlinked private document');
    }
  }

  async markReplaced(documentId: string): Promise<void> {
    await this.dependencies.markReplaced(documentId);
  }

  async updateDraftExpiry(
    documentId: string,
    userId: string,
    vehicleId: string | null,
    expiresAt: Date | null,
  ): Promise<void> {
    const updated = await this.dependencies.updateDraftExpiry(
      documentId,
      userId,
      vehicleId,
      expiresAt,
    );
    if (!updated) {
      throw new AppError('Draft document is no longer editable', 409);
    }
  }

  async review(
    documentId: string,
    status: 'APPROVED' | 'REJECTED',
    reviewedBy: string,
    rejectionReason?: string,
  ) {
    const existing = await this.dependencies.findById(documentId);
    if (!existing) throw new AppError('Document not found', 404);
    if (existing.user_id.toString() === reviewedBy) {
      throw new AppError('You cannot review your own document', 403);
    }
    if (
      status === 'APPROVED' &&
      existing.expires_at &&
      existing.expires_at <= new Date()
    ) {
      throw new AppError('Expired documents cannot be approved', 409);
    }
    const updated = await this.dependencies.updateReviewIfPending(
      documentId,
      status,
      reviewedBy,
      rejectionReason,
    );
    if (updated) return toPublicDocument(updated);
    const exists = await this.dependencies.findById(documentId);
    if (!exists) throw new AppError('Document not found', 404);
    throw new AppError('Document has already been reviewed', 409);
  }

  private async openDocument(
    document: IDocument & { _id: Types.ObjectId },
  ): Promise<{
    document: ReturnType<typeof toPublicDocument>;
    stream: ReadStream;
  }> {
    if (!(await this.dependencies.storage.exists(document.storage_key))) {
      throw new AppError('Private document file is unavailable', 404);
    }
    return {
      document: toPublicDocument(document),
      stream: this.dependencies.storage.open(document.storage_key),
    };
  }
}
