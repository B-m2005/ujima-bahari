import { Prisma } from '@prisma/client';

/** Never expose passwordHash: every user response goes through this select. */
export const USER_PUBLIC_SELECT = {
  id: true,
  fullName: true,
  email: true,
  phoneNumber: true,
  role: true,
  status: true,
  bmuId: true,
  bmu: { select: { id: true, name: true, county: true } },
  lastLoginAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;
