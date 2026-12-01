package com.eatgo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    // Expected arrival time chosen by customer
    private LocalDateTime expectedArrivalTime;

    // Calculated preparation start time
    private LocalDateTime preparationStartTime;

    // Number of people in the group
    private Integer groupSize;

    // Commitment amount (calculated by service)
    private Long commitmentAmountCents; // store in smallest currency unit

    // Estimated preparation time in minutes
    private Integer estimatedPreparationTimeMinutes;

    // Payment & Refund status
    private String paymentStatus; // UNPAID, PAID, REFUNDED
    private String refundStatus;  // REFUNDABLE_BEFORE_PREPARATION, COMPLETED, NON_REFUNDABLE

    // Notifications
    @Column(length = 500)
    private String kitchenNotification;

    @Column(length = 500)
    private String customerNotification;

    // Timestamps
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<OrderItem> items;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<OrderStatusHistory> statusHistory;

    @OneToOne(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Payment payment;
}
