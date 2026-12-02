package com.theatre.booking.exception;

public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}
