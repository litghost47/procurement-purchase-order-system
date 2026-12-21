package com.procurement.exception;

/** A value is invalid in relation to another value, such as an end date before a start date. Returned as 400. */
public class InvalidFieldException extends RuntimeException {

    private final String field;

    public InvalidFieldException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
