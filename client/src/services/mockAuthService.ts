import type { FarmerProfile, SessionMode } from '../types';

/**
 * Replaceable Authentication Service Interface.
 * In this frontend-only phase, authentication is a local demonstration session.
 * No real passwords are stored or transmitted.
 */
export interface AuthService {
  loginDemo(): Promise<{ mode: SessionMode }>;
  loginPrototype(identifier: string): Promise<{ mode: SessionMode; identifier: string }>;
  signupPrototype(profile: Partial<FarmerProfile>): Promise<{ mode: SessionMode }>;
  logout(): Promise<void>;
}

export const mockAuthService: AuthService = {
  async loginDemo() {
    return { mode: 'demo' };
  },
  async loginPrototype(identifier: string) {
    return { mode: 'user', identifier };
  },
  async signupPrototype() {
    return { mode: 'user' };
  },
  async logout() {
    return;
  },
};
