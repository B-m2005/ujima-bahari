import { ApplicationStatus } from '@prisma/client';

/** The only legal lifecycle moves. Terminal states have no exits. */
export const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  SUBMITTED: ['UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WITHDRAWN'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED', 'WITHDRAWN'],
  APPROVED: [],
  REJECTED: [],
  WITHDRAWN: [],
};

export const OPEN_STATUSES: ApplicationStatus[] = ['SUBMITTED', 'UNDER_REVIEW'];

export function canTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function statusesThatCanMoveTo(to: ApplicationStatus): ApplicationStatus[] {
  return (Object.keys(ALLOWED_TRANSITIONS) as ApplicationStatus[]).filter((s) => canTransition(s, to));
}
