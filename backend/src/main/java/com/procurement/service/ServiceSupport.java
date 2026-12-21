package com.procurement.service;

import com.procurement.exception.InvalidFieldException;
import java.time.LocalDate;
import java.util.Locale;

/** Small helpers shared by the service classes. */
final class ServiceSupport {

    private ServiceSupport() {
    }

    /** Builds a lower-case LIKE pattern; an empty search matches everything. */
    static String likePattern(String search) {
        return search == null || search.isBlank() ? "%" : "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
    }

    static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    static void requireNotBefore(LocalDate date, LocalDate earliest, String field, String message) {
        if (date.isBefore(earliest)) {
            throw new InvalidFieldException(field, message);
        }
    }

    /** Example: documentNumber("PR", 2026, 7) gives PR-2026-0007. */
    static String documentNumber(String prefix, int year, long sequence) {
        return String.format("%s-%d-%04d", prefix, year, sequence);
    }
}
