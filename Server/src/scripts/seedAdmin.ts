import { z } from 'zod';

import { connectMongoDB, disconnectMongoDB } from '../infrastructure/database/mongo.js';
import { passwordService } from '../modules/auth/services/password.service.js';
import { User } from '../modules/users/models/user.model.js';
import { userRepository } from '../modules/users/repositories/user.repository.js';

const adminCredentialsSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, 'must be at least 8 characters')
    .max(72, 'must be at most 72 characters')
    .refine(
      (password) => Buffer.byteLength(password, 'utf8') <= 72,
      'must be at most 72 bytes when encoded as UTF-8',
    ),
  termsAcceptedAt: z
    .string()
    .trim()
    .min(1, 'is required')
    .pipe(z.coerce.date()),
});

const seedAdmin = async (): Promise<void> => {
  try {
    const credentials = adminCredentialsSchema.safeParse({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      termsAcceptedAt: process.env.ADMIN_TERMS_ACCEPTED_AT,
    });

    if (!credentials.success) {
      const envVariables: Record<string, string> = {
        email: 'ADMIN_EMAIL',
        password: 'ADMIN_PASSWORD',
        termsAcceptedAt: 'ADMIN_TERMS_ACCEPTED_AT',
      };

      for (const issue of credentials.error.issues) {
        const variable = envVariables[String(issue.path[0])];
        console.error(`Invalid ${variable}: ${issue.message}`);
      }
      process.exitCode = 1;
      return;
    }

    await connectMongoDB();

    const existingUser = await userRepository.findByEmail(credentials.data.email);

    if (existingUser) {
      console.error(
        `An account already exists for ${credentials.data.email}. No changes were made. ` +
          'For safe manual promotion instructions, see the Admin provisioning section in README.md.',
      );
      process.exitCode = 1;
      return;
    }

    const passwordHash = await passwordService.hashPassword(
      credentials.data.password,
    );

    await User.create({
      name: 'Admin',
      email: credentials.data.email,
      password_hash: passwordHash,
      gender: 'OTHER',
      roles: ['ADMIN'],
      current_role: 'PASSENGER',
      email_verified: true,
      terms_accepted_at: credentials.data.termsAcceptedAt,
      status: 'ACTIVE',
    });

    console.log(`Admin account created for ${credentials.data.email}.`);
  } catch (error) {
    const errorType = error instanceof Error ? error.name : 'Unknown error';
    console.error(
      `Admin provisioning failed (${errorType}). Check MongoDB connectivity and retry.`,
    );
    process.exitCode = 1;
  } finally {
    try {
      await disconnectMongoDB();
    } catch {
      console.error('Failed to disconnect from MongoDB after admin provisioning.');
      process.exitCode = 1;
    }
  }
};

void seedAdmin();
