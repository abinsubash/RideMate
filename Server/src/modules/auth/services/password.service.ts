import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export const passwordService = {
  hashPassword: async (password: string): Promise<string> => {
    return bcrypt.hash(password, SALT_ROUNDS);
  },

  comparePassword: async (
    password: string,
    passwordHash: string,
  ): Promise<boolean> => {
    return bcrypt.compare(password, passwordHash);
  },
};
