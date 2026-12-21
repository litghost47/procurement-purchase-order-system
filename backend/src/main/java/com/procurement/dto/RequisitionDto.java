package com.procurement.dto;

import com.procurement.entity.Product;
import com.procurement.entity.PurchaseRequisition;
import com.procurement.entity.RequisitionStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class RequisitionDto {

    private RequisitionDto() {
    }

    public record Request(
            @NotNull(message = "Request date is required")
            LocalDate requestDate,

            @NotBlank(message = "Department is required")
            @Size(max = 60, message = "Department can be at most 60 characters")
            String department,

            @NotBlank(message = "Requested by is required")
            @Size(max = 80, message = "Requested by can be at most 80 characters")
            String requestedBy,

            @NotNull(message = "Required date is required")
            LocalDate requiredDate,

            @NotNull(message = "Product is required")
            Long productId,

            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 1000000, message = "Quantity can be at most 1000000")
            Integer quantity,

            @NotNull(message = "Estimated unit price is required")
            @DecimalMin(value = "0.01", message = "Estimated unit price must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Use at most 10 digits and 2 decimals")
            BigDecimal estimatedPrice,

            @Size(max = 500, message = "Remarks can be at most 500 characters")
            String remarks) {
    }

    public record Response(Long requisitionId, String requestNumber, LocalDate requestDate, String department,
                           String requestedBy, LocalDate requiredDate, Long productId, String productName,
                           String productSku, String unit, Integer quantity, BigDecimal estimatedPrice,
                           BigDecimal estimatedTotal, RequisitionStatus status, String remarks,
                           List<RequisitionStatus> nextStatuses) {

        public static Response from(PurchaseRequisition r) {
            Product p = r.getProduct();
            return new Response(r.getRequisitionId(), r.getRequestNumber(), r.getRequestDate(), r.getDepartment(),
                    r.getRequestedBy(), r.getRequiredDate(), p.getProductId(), p.getProductName(), p.getSku(),
                    p.getUnit(), r.getQuantity(), r.getEstimatedPrice(),
                    r.getEstimatedPrice().multiply(BigDecimal.valueOf(r.getQuantity())), r.getStatus(),
                    r.getRemarks(), r.getStatus().nextStatuses().stream().sorted().toList());
        }
    }
}
