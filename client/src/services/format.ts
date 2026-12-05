import type { ApplicationStatus, EquipmentCategory } from '../types';

export const kes = (v: string | number) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(Number(v));

export const date = (v?: string | null) =>
  v ? new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(v)) : '-';

export const dateTime = (v?: string | null) =>
  v ? new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(v)) : '-';

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  SUBMITTED: 'Submitted', UNDER_REVIEW: 'Under review', APPROVED: 'Approved', REJECTED: 'Not approved', WITHDRAWN: 'Withdrawn',
};

export const CATEGORY_LABEL: Record<EquipmentCategory, string> = {
  FISHING_BOAT: 'Fishing boat', OUTBOARD_ENGINE: 'Outboard engine', LEGAL_NETS: 'Legal nets and gear',
  FISH_CAGES: 'Fish cages', COLD_STORAGE: 'Cold storage', SAFETY_GEAR: 'Safety gear', OTHER: 'Other equipment',
};
