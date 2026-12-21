package com.procurement.dto;

import com.procurement.entity.Product;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public final class ProductDto {

    private ProductDto() {
    }

    public record Request(
            @NotBlank(message = "SKU is required")
            @Pattern(regexp = "^[A-Za-z0-9-]{3,30}$", message = "Use 3 to 30 letters, digits or hyphens")
            String sku,

            @NotBlank(message = "Product name is required")
            @Size(max = 120, message = "Product name can be at most 120 characters")
            String productName,

            @Size(max = 500, message = "Description can be at most 500 characters")
            String description,

            @NotBlank(message = "Unit is required")
            @Size(max = 20, message = "Unit can be at most 20 characters")
            String unit,

            @NotNull(message = "Standard price is required")
            @DecimalMin(value = "0.01", message = "Standard price must be greater than zero")
            @Digits(integer = 10, fraction = 2, message = "Use at most 10 digits and 2 decimals")
            BigDecimal standardPrice,

            @NotNull(message = "Active flag is required")
            Boolean active) {
    }

    public record Response(Long productId, String sku, String productName, String description, String unit,
                           BigDecimal standardPrice, boolean active) {

        public static Response from(Product p) {
            return new Response(p.getProductId(), p.getSku(), p.getProductName(), p.getDescription(), p.getUnit(),
                    p.getStandardPrice(), p.isActive());
        }
    }
}
