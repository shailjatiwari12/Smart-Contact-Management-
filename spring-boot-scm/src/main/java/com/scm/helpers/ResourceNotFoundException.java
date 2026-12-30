package com.scm.helpers;

/**
 * Domain exception thrown when a requested contact or user record cannot be found
 * or does not belong to the currently authenticated user.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    public ResourceNotFoundException() {
        super("The requested resource could not be found.");
    }
}
