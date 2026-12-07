import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { User } from '../modules/users/models/user.model.js';
import { UserSuspension } from '../modules/users/models/userSuspension.model.js';

async function ensureIndexes() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    await Promise.all([User.createIndexes(), UserSuspension.createIndexes()]);
    console.log('User suspension indexes ensured');
  } catch (error) {
    console.error('Unable to ensure user suspension indexes:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void ensureIndexes();
