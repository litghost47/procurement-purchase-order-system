package com.procurement.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long openRequisitions,
        long pendingQuotations,
        long openOrders,
        BigDecimal outstandingOrderValue,
        Map<String, Long> requisitionsByStatus,
        List<PurchaseOrderDto.Response> delayedOrders,
        List<PurchaseOrderDto.Response> upcomingDeliveries) {
}
