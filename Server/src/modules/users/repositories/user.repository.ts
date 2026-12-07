import { Types } from 'mongoose';
import { User } from '../models/user.model.js';
import type { CurrentRole, IUser, UserRole } from '../types/user.types.js';
import type { UpdateProfileInput } from '../schemas/user.schema.js';

export const userRepository = {
  findByEmail: (email: string) => {
    return User.findOne({ email: email.toLowerCase() }).exec();
  },
  findByPhone: async (phone: string) => {
    return User.findOne({ phone }).exec();
  },
  findById: async (userId: string) => {
    if (!Types.ObjectId.isValid(userId)) {
      return null;
    }

    return User.findById(userId).exec();
  },

  findByIds: (userIds: string[]) =>
    User.find({ _id: { $in: userIds } })
      .select(
        'name email phone gender date_of_birth location bio avatar_url profile_image_key status deleted_at',
      )
      .exec(),

  updateEmailVerified: async (userId: string, verified: boolean) => {
    return User.findByIdAndUpdate(
      userId,
      { email_verified: verified },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  addRole: async (userId: string, role: UserRole) => {
    return User.findByIdAndUpdate(
      userId,
      { $addToSet: { roles: role } },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  updateCurrentRole: async (userId: string, currentRole: CurrentRole) => {
    return User.findByIdAndUpdate(
      userId,
      { current_role: currentRole },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  findByEmailForLogin: async (email: string) => {
    return User.findOne({ email: email.toLowerCase() })
      .select('+password_hash')
      .exec();
  },

  findByPhoneForLogin: async (phone: string) => {
    return User.findOne({ phone }).select('+password_hash').exec();
  },
  createForRegistration: async (
    data: Pick<
      IUser,
      | 'name'
      | 'email'
      | 'phone'
      | 'password_hash'
      | 'gender'
      | 'terms_accepted_at'
    >,
  ) => {
    return User.create({
      ...data,
      email_verified: true,
    });
  },
  updatePassword: async (userId: string, passwordHash: string) => {
    return User.findByIdAndUpdate(
      userId,
      { password_hash: passwordHash },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  findByGoogleId: async (googleId: string) => {
    return User.findOne({ google_id: googleId }).exec();
  },

  createForGoogle: async (
    data: Pick<IUser, 'name' | 'email' | 'google_id' | 'terms_accepted_at'> & {
      avatar_url?: string;
    },
  ) => {
    return User.create({
      ...data,
      email_verified: true,
      roles: ['PASSENGER'],
      current_role: 'PASSENGER',
      status: 'ACTIVE',
    });
  },

  linkGoogleAccount: async (userId: string, googleId: string) => {
    return User.findByIdAndUpdate(
      userId,
      { google_id: googleId },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  updateProfile: async (userId: string, data: UpdateProfileInput) => {
    return User.findByIdAndUpdate(
      userId,
      { $set: data },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).exec();
  },
  setProfileImageKey: async (userId: string, storageKey: string) => {
    return User.findByIdAndUpdate(
      userId,
      { $set: { profile_image_key: storageKey } },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  suspendIfActive: (
    userId: string,
    adminId: string,
    suspensionId: string,
    suspendedAt: Date,
    suspensionUntil: Date,
    reason: string | null,
  ) =>
    User.findOneAndUpdate(
      {
        _id: userId,
        status: 'ACTIVE',
        roles: { $nin: ['ADMIN'] },
        deleted_at: { $exists: false },
      },
      {
        $set: {
          status: 'SUSPENDED',
          suspended_at: suspendedAt,
          suspension_until: suspensionUntil,
          suspended_reason: reason,
          suspended_by: new Types.ObjectId(adminId),
          active_suspension_id: new Types.ObjectId(suspensionId),
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
  activateSuspension: (userId: string, suspensionId: string) =>
    User.findOneAndUpdate(
      {
        _id: userId,
        status: 'SUSPENDED',
        active_suspension_id: new Types.ObjectId(suspensionId),
      },
      {
        $set: { status: 'ACTIVE' },
        $unset: {
          suspended_at: 1,
          suspension_until: 1,
          suspended_reason: 1,
          suspended_by: 1,
          active_suspension_id: 1,
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
  activateLegacySuspension: (userId: string) =>
    User.findOneAndUpdate(
      {
        _id: userId,
        status: 'SUSPENDED',
        active_suspension_id: { $exists: false },
      },
      {
        $set: { status: 'ACTIVE' },
        $unset: {
          suspended_at: 1,
          suspension_until: 1,
          suspended_reason: 1,
          suspended_by: 1,
          active_suspension_id: 1,
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
  activateExpiredSuspension: (
    userId: string,
    suspensionId: string | undefined,
    now: Date,
  ) =>
    User.findOneAndUpdate(
      {
        _id: userId,
        status: 'SUSPENDED',
        suspension_until: { $lte: now },
        ...(suspensionId
          ? { active_suspension_id: new Types.ObjectId(suspensionId) }
          : {}),
      },
      {
        $set: { status: 'ACTIVE' },
        $unset: {
          suspended_at: 1,
          suspension_until: 1,
          suspended_reason: 1,
          suspended_by: 1,
          active_suspension_id: 1,
        },
      },
      { returnDocument: 'after', runValidators: true },
    ).exec(),
  removeProfileImage: async (userId: string) => {
    return User.findByIdAndUpdate(
      userId,
      { $unset: { profile_image_key: 1, avatar_url: 1 } },
      { returnDocument: 'after', runValidators: true },
    ).exec();
  },
  findByIdWithPassword: async (userId: string) => {
    if (!Types.ObjectId.isValid(userId)) {
      return null;
    }

    return User.findById(userId).select('+password_hash').exec();
  },
  setPasswordIfNotExists: async (userId: string, passwordHash: string) => {
    return User.findOneAndUpdate(
      {
        _id: userId,
        $or: [{ password_hash: { $exists: false } }, { password_hash: null }],
      },
      { $set: { password_hash: passwordHash } },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    ).exec();
  },
};
