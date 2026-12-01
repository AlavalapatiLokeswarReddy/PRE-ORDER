package com.eatgo.repository;

import com.eatgo.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {
    // Additional query methods can be added as needed
}
