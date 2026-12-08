package com.eatgo.service;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

/**
 * Fail-closed production payment adapter until a real payment gateway is configured.
 * This prevents the demo implementation from marking real customer orders as paid.
 */
@Service
@Profile("prod")
public class UnavailableProductionPaymentService implements PaymentService {
    @Override
    public boolean processPayment(Long orderId, long amountCents) {
        return false;
    }
}
