package com.procurement.exception;

/** The request is well formed but conflicts with existing data or a rule. Returned as 409 Conflict. */
public class BusinessRuleException extends RuntimeException {

    private final String field;

    public BusinessRuleException(String message) {
        this(null, message);
    }

    /** @param field the form field the message belongs to, so the UI can show it there */
    public BusinessRuleException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
