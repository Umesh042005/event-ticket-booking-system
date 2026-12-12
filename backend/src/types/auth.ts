import type { UserRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}
