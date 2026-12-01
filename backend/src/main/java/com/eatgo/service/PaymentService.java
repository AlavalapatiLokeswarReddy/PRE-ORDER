package com.eatgo.service;

public interface PaymentService {
    /**
     * Process a payment of the given amount (in cents) for the specified order.
     * Returns true if payment succeeded, false otherwise.
     */
    boolean processPayment(Long orderId, long amountCents);
}
