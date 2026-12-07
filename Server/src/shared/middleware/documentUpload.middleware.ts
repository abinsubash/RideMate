import multer from 'multer';
import type { Request, RequestHandler } from 'express';

import { AppError } from '../errors/AppError.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 4;
const MAX_TOTAL_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_REQUEST,
    fields: 20,
    parts: 24,
  },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(
        new AppError('Only JPG, PNG, and PDF documents are accepted', 400),
      );
      return;
    }
    callback(null, true);
  },
});

export const uploadLicenceDocument = upload.single('licence_document');

const uploadVehicleDocumentFields = upload.fields([
  { name: 'rc_document', maxCount: 1 },
  { name: 'insurance_document', maxCount: 1 },
  { name: 'puc_document', maxCount: 1 },
  { name: 'rental_agreement_document', maxCount: 1 },
]);

export const uploadVehicleDocuments: RequestHandler = (req, res, next) => {
  uploadVehicleDocumentFields(req, res, (error: unknown) => {
    if (error) {
      next(error);
      return;
    }

    const files = req.files;
    const totalBytes =
      files && !Array.isArray(files)
        ? Object.values(files)
            .flat()
            .reduce((total, file) => total + file.size, 0)
        : 0;
    if (totalBytes > MAX_TOTAL_FILE_SIZE_BYTES) {
      next(new AppError('Total document upload exceeds the 15 MB limit', 413));
      return;
    }
    next();
  });
};

export function getUploadedFile(
  files: Request['files'],
  fieldName: string,
): Express.Multer.File | undefined {
  if (!files || Array.isArray(files)) return undefined;
  return files[fieldName]?.[0];
}
