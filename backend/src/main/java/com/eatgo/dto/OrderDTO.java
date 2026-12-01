package com.eatgo.dto;

import com.eatgo.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDTO {
    private String id;
    @NotNull
    private String customerId;
    private String customerName;
    private String customerCode;
    @NotNull
    private String restaurantId;
    private String restaurantName;
    private OrderStatus status;
    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = FlexibleLocalDateTimeDeserializer.class)
    private LocalDateTime expectedArrivalTime;
    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = FlexibleLocalDateTimeDeserializer.class)
    private LocalDateTime preparationStartTime;
    private Integer groupSize;
    private Long commitmentAmountCents;
    private Integer estimatedPreparationTimeMinutes;
    private java.math.BigDecimal subtotal;
    private java.math.BigDecimal commitmentDeposit;
    private java.math.BigDecimal remainingPayable;
    private String paymentStatus;
    private String refundStatus;
    private String kitchenNotification;
    private String customerNotification;
    private LocalDateTime createdAt;
    private List<OrderItemDTO> items;
    // getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerCode() { return customerCode; }
    public void setCustomerCode(String customerCode) { this.customerCode = customerCode; }
    public String getRestaurantId() { return restaurantId; }
    public void setRestaurantId(String restaurantId) { this.restaurantId = restaurantId; }
    public String getRestaurantName() { return restaurantName; }
    public void setRestaurantName(String restaurantName) { this.restaurantName = restaurantName; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public LocalDateTime getExpectedArrivalTime() { return expectedArrivalTime; }
    public void setExpectedArrivalTime(LocalDateTime expectedArrivalTime) { this.expectedArrivalTime = expectedArrivalTime; }
    public LocalDateTime getPreparationStartTime() { return preparationStartTime; }
    public void setPreparationStartTime(LocalDateTime preparationStartTime) { this.preparationStartTime = preparationStartTime; }
    public Integer getGroupSize() { return groupSize; }
    public void setGroupSize(Integer groupSize) { this.groupSize = groupSize; }
    public Long getCommitmentAmountCents() { return commitmentAmountCents; }
    public void setCommitmentAmountCents(Long commitmentAmountCents) { this.commitmentAmountCents = commitmentAmountCents; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }
    public String getKitchenNotification() { return kitchenNotification; }
    public void setKitchenNotification(String kitchenNotification) { this.kitchenNotification = kitchenNotification; }
    public String getCustomerNotification() { return customerNotification; }
    public void setCustomerNotification(String customerNotification) { this.customerNotification = customerNotification; }
    public Integer getEstimatedPreparationTimeMinutes() { return estimatedPreparationTimeMinutes; }
    public void setEstimatedPreparationTimeMinutes(Integer estimatedPreparationTimeMinutes) { this.estimatedPreparationTimeMinutes = estimatedPreparationTimeMinutes; }
    public java.math.BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(java.math.BigDecimal subtotal) { this.subtotal = subtotal; }
    public java.math.BigDecimal getCommitmentDeposit() { return commitmentDeposit; }
    public void setCommitmentDeposit(java.math.BigDecimal commitmentDeposit) { this.commitmentDeposit = commitmentDeposit; }
    public java.math.BigDecimal getRemainingPayable() { return remainingPayable; }
    public void setRemainingPayable(java.math.BigDecimal remainingPayable) { this.remainingPayable = remainingPayable; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public List<OrderItemDTO> getItems() { return items; }
    public void setItems(List<OrderItemDTO> items) { this.items = items; }
}
