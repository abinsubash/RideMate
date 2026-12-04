import type { Gender } from '../../users/types/user.types.js';

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  gender: Gender;
  terms_accepted: true;
}
