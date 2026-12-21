package com.procurement.entity;

import java.util.Set;

/** RECEIVED means the quotation is waiting for review. */
public enum QuotationStatus {
    RECEIVED,
    ACCEPTED,
    REJECTED;

    public Set<QuotationStatus> nextStatuses() {
        return this == RECEIVED ? Set.of(ACCEPTED, REJECTED) : Set.of();
    }
}
