package com.procurement.entity;

import java.util.List;
import java.util.Set;

public enum PurchaseOrderStatus {
    DRAFT,
    ISSUED,
    PARTIALLY_RECEIVED,
    RECEIVED,
    CANCELLED;

    /** Orders placed with a supplier and not yet fully delivered. */
    public static final List<PurchaseOrderStatus> OPEN = List.of(ISSUED, PARTIALLY_RECEIVED);

    public Set<PurchaseOrderStatus> nextStatuses() {
        return switch (this) {
            case DRAFT -> Set.of(ISSUED, CANCELLED);
            case ISSUED -> Set.of(PARTIALLY_RECEIVED, RECEIVED, CANCELLED);
            case PARTIALLY_RECEIVED -> Set.of(RECEIVED);
            case RECEIVED, CANCELLED -> Set.of();
        };
    }
}
