export const KYC_STATUSES = ["PENDING", "SUCCESS", "FAILED"] as const;
export const CARD_STATUSES = ["PENDING", "ACTIVATED", "BLOCKED"] as const;
export const CASE_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const STAFF_ROLES = ["REVIEWER", "VIEWER"] as const;

export type KycStatus = (typeof KYC_STATUSES)[number];
export type CardStatus = (typeof CARD_STATUSES)[number];
export type CaseStatus = (typeof CASE_STATUSES)[number];
export type StaffRole = (typeof STAFF_ROLES)[number];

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

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  REVIEWER: "Reviewer",
  VIEWER: "Viewer",
};

/** Case status a decision moves a case to, keyed by the action name. */
export const DECISION_OUTCOMES = {
  APPROVE: "APPROVED",
  REJECT: "REJECTED",
} as const satisfies Record<string, CaseStatus>;

export type DecisionAction = keyof typeof DECISION_OUTCOMES;

export function isKycStatus(value: string): value is KycStatus {
  return (KYC_STATUSES as readonly string[]).includes(value);
}

export function isCardStatus(value: string): value is CardStatus {
  return (CARD_STATUSES as readonly string[]).includes(value);
}

export function isCaseStatus(value: string): value is CaseStatus {
  return (CASE_STATUSES as readonly string[]).includes(value);
}

export function isDecisionAction(value: string): value is DecisionAction {
  return Object.prototype.hasOwnProperty.call(DECISION_OUTCOMES, value);
}

export type CustomerRow = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  kycStatus: KycStatus;
  isPrimary: boolean;
  canWithdraw: boolean;
  cardStatus: CardStatus;
};

export type CaseRow = {
  id: number;
  status: CaseStatus;
  createdAt: string;
  user: CustomerRow;
};

export type CasesResponse = {
  cases: CaseRow[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type Staff = {
  id: number;
  name: string;
  role: StaffRole;
};

export const PAGE_SIZE = 9;

/** Header carrying the review staff the client is acting as. */
export const STAFF_ID_HEADER = "x-staff-id";
