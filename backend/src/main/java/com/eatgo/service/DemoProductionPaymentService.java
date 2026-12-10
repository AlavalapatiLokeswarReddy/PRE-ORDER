package com.eatgo.service;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

/**
 * Demo-only production adapter. It confirms the simulated order flow but never
 * contacts a payment provider or transfers money. The UI labels it as a demo.
 */
@Service
@Profile("prod")
public class DemoProductionPaymentService implements PaymentService {
    @Override
    public boolean processPayment(Long orderId, long amountCents) {
        System.out.printf("DEMO payment confirmed (no charge): order=%d amount=%d cents%n", orderId, amountCents);
        return true;
    }
}
