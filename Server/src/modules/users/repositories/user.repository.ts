import { Types } from 'mongoose';
import { User } from '../models/user.model.js';
import type { CurrentRole, IUser, UserRole } from '../types/user.types.js';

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

  updateEmailVerified: async (userId: string, verified: boolean) => {
    return User.findByIdAndUpdate(
      userId,
      { email_verified: verified },
      { new: true, runValidators: true },
    ).exec();
  },
  addRole: async (userId: string, role: UserRole) => {
    return User.findByIdAndUpdate(
      userId,
      { $addToSet: { roles: role } },
      { new: true, runValidators: true },
    ).exec();
  },
  updateCurrentRole: async (userId: string, currentRole: CurrentRole) => {
    return User.findByIdAndUpdate(
      userId,
      { current_role: currentRole },
      { new: true, runValidators: true },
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
      { new: true, runValidators: true },
    ).exec();
  },
};
