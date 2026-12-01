package com.eatgo.service;

import com.eatgo.entity.Order;
import org.springframework.stereotype.Service;

/**
 * Simple notification service that logs messages. In a real system this would push
 * in‑app snackbars, send emails/SMS, etc.
 */
@Service
public class NotificationService {

    public void sendNewOrderNotification(Order order) {
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Guest";
        String restaurantName = order.getRestaurant() != null ? order.getRestaurant().getName() : "Kitchen";
        long itemsCount = order.getItems() != null ? order.getItems().stream().mapToLong(com.eatgo.entity.OrderItem::getQuantity).sum() : 0;
        double subtotal = order.getItems() != null ? order.getItems().stream()
                .mapToDouble(i -> i.getPriceAtOrder().doubleValue() * i.getQuantity()).sum() : 0.0;
        double deposit = (order.getCommitmentAmountCents() != null ? order.getCommitmentAmountCents() : 0) / 100.0;
        System.out.println(String.format(
                "[Notification to Restaurant %s] New Pre-Order REQUESTED from %s: %d items, %d guests, Arrival: %s, Subtotal: ₹%.0f, Commitment Deposit: ₹%.0f",
                restaurantName, customerName, itemsCount, order.getGroupSize(), order.getExpectedArrivalTime(), subtotal, deposit
        ));
    }

    public void sendOrderAcceptedNotification(Order order) {
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Customer";
        System.out.println(String.format(
                "[Notification to Customer %s] Your order has been accepted. Please proceed with payment.",
                customerName
        ));
    }

    public void sendOrderRejectedNotification(Order order) {
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Customer";
        System.out.println(String.format(
                "[Notification to Customer %s] The restaurant rejected the order.",
                customerName
        ));
    }

    public void sendPreparationReminder(Order order) {
        System.out.println("[Notification] Preparation reminder for Order " + order.getId() +
                " (Restaurant: " + (order.getRestaurant() != null ? order.getRestaurant().getId() : "") + ")");
    }

    public void sendNoShowNotification(Order order) {
        System.out.println("[Notification] No‑show detected for Order " + order.getId());
    }

    public void sendReadyNotification(Order order) {
        System.out.println("[Notification] Order " + order.getId() + " is READY for pickup.");
    }

    public void sendPaymentConfirmedKitchenNotification(Order order, String message) {
        String restaurantName = order.getRestaurant() != null ? order.getRestaurant().getName() : "Kitchen";
        System.out.println(String.format("[Notification to Restaurant %s] %s", restaurantName, message));
    }

    public void sendPreparationStartedCustomerNotification(Order order, String message) {
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Customer";
        System.out.println(String.format("[Notification to Customer %s] %s", customerName, message));
    }

    public void sendCancellationRefundNotification(Order order) {
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Customer";
        double refundAmount = (order.getCommitmentAmountCents() != null ? order.getCommitmentAmountCents() : 0) / 100.0;
        System.out.println(String.format(
                "[Notification to Customer %s] Your order has been cancelled. Your commitment deposit of ₹%.0f has been refunded.",
                customerName, refundAmount));
    }
}
