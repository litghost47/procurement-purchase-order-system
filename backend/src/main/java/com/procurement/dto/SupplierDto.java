package com.procurement.dto;

import com.procurement.entity.Supplier;
import com.procurement.entity.SupplierStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class SupplierDto {

    private SupplierDto() {
    }

    public record Request(
            @NotBlank(message = "Supplier code is required")
            @Pattern(regexp = "^[A-Za-z0-9-]{3,20}$", message = "Use 3 to 20 letters, digits or hyphens")
            String supplierCode,

            @NotBlank(message = "Company name is required")
            @Size(max = 120, message = "Company name can be at most 120 characters")
            String companyName,

            @NotBlank(message = "Contact person is required")
            @Size(max = 80, message = "Contact person can be at most 80 characters")
            String contactPerson,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email address")
            @Size(max = 120, message = "Email can be at most 120 characters")
            String email,

            @NotBlank(message = "Phone is required")
            @Pattern(regexp = "^\\+?[0-9][0-9 -]{6,18}$", message = "Enter a valid phone number")
            String phone,

            @Size(max = 255, message = "Address can be at most 255 characters")
            String address,

            @NotBlank(message = "City is required")
            @Size(max = 60, message = "City can be at most 60 characters")
            String city,

            @NotNull(message = "Status is required")
            SupplierStatus status) {
    }

    public record Response(Long supplierId, String supplierCode, String companyName, String contactPerson,
                           String email, String phone, String address, String city, SupplierStatus status) {

        public static Response from(Supplier s) {
            return new Response(s.getSupplierId(), s.getSupplierCode(), s.getCompanyName(), s.getContactPerson(),
                    s.getEmail(), s.getPhone(), s.getAddress(), s.getCity(), s.getStatus());
        }
    }
}
