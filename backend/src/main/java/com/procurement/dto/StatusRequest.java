package com.procurement.dto;

import jakarta.validation.constraints.NotNull;

/** Body of PUT /{id}/status. T is the status enum of the resource. */
public record StatusRequest<T extends Enum<T>>(@NotNull(message = "Status is required") T status) {
}
