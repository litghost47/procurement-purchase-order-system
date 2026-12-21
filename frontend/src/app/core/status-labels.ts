import { QuotationStatus } from './models';

/** Plain-language names for the status codes used by the API. */
const LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  ORDERED: 'Ordered',
  CLOSED: 'Closed',
  RECEIVED: 'Received',
  ACCEPTED: 'Accepted',
  ISSUED: 'Issued',
  PARTIALLY_RECEIVED: 'Partly received',
  CANCELLED: 'Cancelled',
  AWAITING: 'Awaiting review',
  DELAYED: 'Delayed',
};

export function statusLabel(status: string): string {
  return LABELS[status] ?? status;
}

/** A received quotation is waiting for review, so it is shown that way. */
export function quotationStatus(status: QuotationStatus): string {
  return status === 'RECEIVED' ? 'AWAITING' : status;
}

/** A status change as the button that performs it, with a confirmation when it cannot be undone. */
export interface StatusAction<T extends string> {
  status: T;
  label: string;
  confirm?: string;
  danger?: boolean;
}
