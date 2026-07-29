export const KYC_STATUSES = ["PENDING", "SUCCESS", "FAILED"] as const;
export const CARD_STATUSES = ["PENDING", "ACTIVATED", "BLOCKED"] as const;

export type KycStatus = (typeof KYC_STATUSES)[number];
export type CardStatus = (typeof CARD_STATUSES)[number];

export const KYC_STATUS_LABELS: Record<KycStatus, string> = {
  PENDING: "Pending",
  SUCCESS: "Success",
  FAILED: "Failed",
};

export const CARD_STATUS_LABELS: Record<CardStatus, string> = {
  PENDING: "Pending",
  ACTIVATED: "Activated",
  BLOCKED: "Blocked",
};

export function isKycStatus(value: string): value is KycStatus {
  return (KYC_STATUSES as readonly string[]).includes(value);
}

export function isCardStatus(value: string): value is CardStatus {
  return (CARD_STATUSES as readonly string[]).includes(value);
}

export type UserRow = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  kycStatus: KycStatus;
  isPrimary: boolean;
  canWithdraw: boolean;
  cardStatus: CardStatus;
};

export type UsersResponse = {
  users: UserRow[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export const PAGE_SIZE = 9;
