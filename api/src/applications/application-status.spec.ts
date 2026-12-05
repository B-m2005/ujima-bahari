import { canTransition, statusesThatCanMoveTo } from './application-status';

describe('application status transitions', () => {
  it('allows a submitted application to enter review', () => {
    expect(canTransition('SUBMITTED', 'UNDER_REVIEW')).toBe(true);
  });
  it('allows decisions from SUBMITTED and UNDER_REVIEW', () => {
    expect(canTransition('SUBMITTED', 'APPROVED')).toBe(true);
    expect(canTransition('UNDER_REVIEW', 'REJECTED')).toBe(true);
  });
  it('treats approved, rejected and withdrawn as terminal', () => {
    for (const s of ['APPROVED', 'REJECTED', 'WITHDRAWN'] as const) {
      expect(canTransition(s, 'APPROVED')).toBe(false);
      expect(canTransition(s, 'REJECTED')).toBe(false);
      expect(canTransition(s, 'UNDER_REVIEW')).toBe(false);
    }
  });
  it('never allows moving back to SUBMITTED', () => {
    expect(statusesThatCanMoveTo('SUBMITTED')).toEqual([]);
  });
  it('lists the statuses that can be decided', () => {
    expect(statusesThatCanMoveTo('APPROVED').sort()).toEqual(['SUBMITTED', 'UNDER_REVIEW']);
  });
});
