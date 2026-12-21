package com.procurement.dto;

import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.Quotation;
import com.procurement.entity.QuotationStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class QuotationDto {

    private QuotationDto() {
    }

    public record Request(
            @NotBlank(message = "Quotation number is required")
            @Pattern(regexp = "^[A-Za-z0-9/-]{3,30}$", message = "Use 3 to 30 letters, digits, hyphens or slashes")
            String quotationNumber,

            @NotNull(message = "Supplier is required")
            Long supplierId,

            @NotNull(message = "Requisition is required")
            Long requisitionId,

            @NotNull(message = "Quotation date is required")
            LocalDate quotationDate,

            @NotNull(message = "Validity date is required")
            LocalDate validityDate,

            @NotNull(message = "Quoted amount is required")
            @DecimalMin(value = "0.01", message = "Quoted amount must be greater than zero")
            @Digits(integer = 12, fraction = 2, message = "Use at most 12 digits and 2 decimals")
            BigDecimal quotedAmount,

            @NotNull(message = "Delivery days is required")
            @Min(value = 0, message = "Delivery days cannot be negative")
            @Max(value = 365, message = "Delivery days can be at most 365")
            Integer deliveryDays) {
    }

    public record Response(Long quotationId, String quotationNumber, Long supplierId, String supplierName,
                           Long requisitionId, String requestNumber, String productName, Integer quantity,
                           LocalDate quotationDate, LocalDate validityDate, BigDecimal quotedAmount,
                           Integer deliveryDays, QuotationStatus status, List<QuotationStatus> nextStatuses) {

        public static Response from(Quotation q) {
            PurchaseRequisition r = q.getRequisition();
            return new Response(q.getQuotationId(), q.getQuotationNumber(), q.getSupplier().getSupplierId(),
                    q.getSupplier().getCompanyName(), r.getRequisitionId(), r.getRequestNumber(),
                    r.getProduct().getProductName(), r.getQuantity(), q.getQuotationDate(), q.getValidityDate(),
                    q.getQuotedAmount(), q.getDeliveryDays(), q.getStatus(),
                    q.getStatus().nextStatuses().stream().sorted().toList());
        }
    }
}
