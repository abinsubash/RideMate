import { privateStorage } from '../../../infrastructure/storage/privateStorage.js';
import { documentRepository } from '../repositories/document.repository.js';
import { DocumentService } from './document.service.js';

export const documentService = new DocumentService({
  storage: privateStorage,
  createRecord: documentRepository.create,
  deleteRecord: documentRepository.deleteById,
  findById: documentRepository.findById,
  findByIdForUser: documentRepository.findByIdForUser,
  findCurrentByVehicle: documentRepository.findCurrentByVehicle,
  markReplaced: documentRepository.markReplaced,
  updateReviewIfPending: documentRepository.updateReviewIfPending,
  updateDraftExpiry: documentRepository.updateDraftExpiry,
});
