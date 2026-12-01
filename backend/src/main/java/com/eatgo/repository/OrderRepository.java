package com.eatgo.repository;

import com.eatgo.entity.Order;
import com.eatgo.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    List<Order> findByRestaurantId(UUID restaurantId);
    List<Order> findByRestaurantIdAndStatus(UUID restaurantId, OrderStatus status);
    long countByRestaurantIdAndStatusIn(UUID restaurantId, List<OrderStatus> statuses);
    List<Order> findByCustomerId(UUID customerId);
    Optional<Order> findByIdAndCustomerId(UUID orderId, UUID customerId);
    // Find orders that need preparation notifications (status CONFIRMED and preparationStartTime before now)
    List<Order> findByStatusAndPreparationStartTimeBefore(OrderStatus status, LocalDateTime time);
}
