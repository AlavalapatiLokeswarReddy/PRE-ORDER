package com.eatgo.service;

import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Profile;

/**
 * Simple mock implementation that always succeeds.
 * In a real system this would integrate with a payment gateway.
 */
@Service
@Profile({"dev", "test"})
public class MockPaymentService implements PaymentService {
    @Override
    public boolean processPayment(Long orderId, long amountCents) {
        // Log the mock payment for visibility
        System.out.println("Mock payment processed for order " + orderId + ": " + amountCents + " cents");
        return true;
    }
}
