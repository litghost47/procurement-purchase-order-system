package com.procurement.dto;

import com.procurement.entity.PurchaseOrder;
import com.procurement.entity.PurchaseOrderStatus;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class PurchaseOrderDto {

    private PurchaseOrderDto() {
    }

    public record Request(
            @NotNull(message = "Supplier is required")
            Long supplierId,

            @NotNull(message = "Requisition is required")
            Long requisitionId,

            /* Optional link to the accepted quotation. */
            Long quotationId,

            @NotNull(message = "Order date is required")
            LocalDate orderDate,

            @NotNull(message = "Expected delivery date is required")
            LocalDate expectedDeliveryDate,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            Integer quantity,

            @NotNull(message = "Total amount is required")
            @DecimalMin(value = "0.01", message = "Total amount must be greater than zero")
            @Digits(integer = 12, fraction = 2, message = "Use at most 12 digits and 2 decimals")
            BigDecimal totalAmount) {
    }

    public record Response(Long purchaseOrderId, String poNumber, Long supplierId, String supplierName,
                           Long requisitionId, String requestNumber, Long quotationId, String quotationNumber,
                           String productName, String unit, LocalDate orderDate, LocalDate expectedDeliveryDate,
                           Integer quantity, BigDecimal totalAmount, PurchaseOrderStatus status, boolean delayed,
                           List<PurchaseOrderStatus> nextStatuses) {

        public static Response from(PurchaseOrder o) {
            PurchaseRequisition r = o.getRequisition();
            Quotation q = o.getQuotation();
            boolean delayed = PurchaseOrderStatus.OPEN.contains(o.getStatus())
                    && o.getExpectedDeliveryDate().isBefore(LocalDate.now());
            return new Response(o.getPurchaseOrderId(), o.getPoNumber(), o.getSupplier().getSupplierId(),
                    o.getSupplier().getCompanyName(), r.getRequisitionId(), r.getRequestNumber(),
                    q == null ? null : q.getQuotationId(), q == null ? null : q.getQuotationNumber(),
                    r.getProduct().getProductName(), r.getProduct().getUnit(), o.getOrderDate(),
                    o.getExpectedDeliveryDate(), o.getQuantity(), o.getTotalAmount(), o.getStatus(), delayed,
                    o.getStatus().nextStatuses().stream().sorted().toList());
        }
    }
}
