import type { NextFunction, RequestHandler } from 'express';

import { documentService } from '../services/document.composition.js';

function getId(res: Parameters<RequestHandler>[1]): string {
  return (res.locals.validated?.params as { id: string }).id;
}

function sendDocument(
  res: Parameters<RequestHandler>[1],
  document: {
    mime_type: string;
    original_filename: string;
  },
  stream: NodeJS.ReadableStream,
) {
  const filename =
    document.original_filename.replace(/[^A-Za-z0-9._-]/g, '_') || 'document';
  res.setHeader('Content-Type', document.mime_type);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  stream.pipe(res);
}

export const documentController = {
  getMine: (async (req, res) => {
    const document = await documentService.findForUser(
      getId(res),
      req.user!.userId,
    );
    res.status(200).json({
      success: true,
      message: 'Document details fetched successfully',
      data: { document },
    });
  }) satisfies RequestHandler,

  downloadMine: (async (req, res, next: NextFunction) => {
    const result = await documentService.openForUser(
      getId(res),
      req.user!.userId,
    );
    result.stream.on('error', (error) => {
      if (res.headersSent) {
        res.destroy(error);
      } else {
        res.removeHeader('Content-Type');
        res.removeHeader('Content-Disposition');
        next(error);
      }
    });
    sendDocument(res, result.document, result.stream);
  }) satisfies RequestHandler,

  getForAdmin: (async (req, res) => {
    const document = await documentService.findForAdmin(getId(res));
    res.status(200).json({
      success: true,
      message: 'Document details fetched successfully',
      data: { document },
    });
  }) satisfies RequestHandler,

  downloadForAdmin: (async (req, res, next: NextFunction) => {
    const result = await documentService.openForAdmin(getId(res));
    result.stream.on('error', (error) => {
      if (res.headersSent) {
        res.destroy(error);
      } else {
        res.removeHeader('Content-Type');
        res.removeHeader('Content-Disposition');
        next(error);
      }
    });
    sendDocument(res, result.document, result.stream);
  }) satisfies RequestHandler,

  review: (async (req, res) => {
    const { status, rejection_reason: rejectionReason } = req.body as {
      status: 'APPROVED' | 'REJECTED';
      rejection_reason?: string;
    };
    const document = await documentService.review(
      getId(res),
      status,
      req.user!.userId,
      rejectionReason,
    );
    res.status(200).json({
      success: true,
      message: `Document ${status.toLowerCase()}`,
      data: { document },
    });
  }) satisfies RequestHandler,
};
