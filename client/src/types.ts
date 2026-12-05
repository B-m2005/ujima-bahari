export type Role = 'FISHER' | 'ADMIN';
export type ApplicationStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
export type GuarantorStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type EquipmentCategory =
  | 'FISHING_BOAT' | 'OUTBOARD_ENGINE' | 'LEGAL_NETS' | 'FISH_CAGES' | 'COLD_STORAGE' | 'SAFETY_GEAR' | 'OTHER';

export interface Bmu {
  id: string; name: string; county: string; location: string;
  registrationNumber?: string | null; isVerified: boolean;
  _count?: { members: number; applications: number };
}
export interface User {
  id: string; fullName: string; email: string; phoneNumber: string; role: Role; status: 'ACTIVE' | 'SUSPENDED';
  bmuId: string | null; bmu: { id: string; name: string; county: string } | null; createdAt: string;
}
export interface Guarantor {
  id: string; fullName: string; phoneNumber: string; relationship: string;
  verificationStatus: GuarantorStatus; verificationNotes?: string | null; verifiedAt?: string | null; consentGivenAt: string;
}
export interface HistoryEntry {
  id: string; fromStatus: ApplicationStatus | null; toStatus: ApplicationStatus; remarks?: string | null; createdAt: string;
  changedBy: { fullName: string; role: Role };
}
export interface Application {
  id: string; referenceNumber: string; equipmentCategory: EquipmentCategory; equipmentName: string;
  equipmentDescription?: string | null; requestedAmountKes: string; purpose: string; status: ApplicationStatus;
  decisionRemarks?: string | null; reviewedAt?: string | null; submittedAt: string;
  bmu: { id: string; name: string; county: string; location?: string; isVerified?: boolean };
  applicant?: { id: string; fullName: string; phoneNumber: string; email?: string };
  reviewer?: { id: string; fullName: string } | null;
  guarantor?: Guarantor | { id: string; verificationStatus: GuarantorStatus } | null;
  statusHistory?: HistoryEntry[];
}
export interface Page<T> { items: T[]; meta: { total: number; page: number; limit: number; totalPages: number } }
export interface Notification { id: string; title: string; message: string; readAt: string | null; createdAt: string; applicationId: string | null }
