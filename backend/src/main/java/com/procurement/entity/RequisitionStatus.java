package com.procurement.entity;

import java.util.Set;

/**
 * Business status of a requisition. Approval is only a status here, not a login or
 * authorisation step. ORDERED is set by the system when a purchase order is created.
 */
public enum RequisitionStatus {
    DRAFT,
    SUBMITTED,
    APPROVED,
    REJECTED,
    ORDERED,
    CLOSED;

    /** Statuses a user may choose next. */
    public Set<RequisitionStatus> nextStatuses() {
        return switch (this) {
            case DRAFT -> Set.of(SUBMITTED);
            case SUBMITTED -> Set.of(APPROVED, REJECTED, DRAFT);
            case REJECTED -> Set.of(DRAFT, CLOSED);
            case APPROVED, ORDERED -> Set.of(CLOSED);
            case CLOSED -> Set.of();
        };
    }
}
