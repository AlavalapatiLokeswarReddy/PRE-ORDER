package com.eatgo.repository;

import com.eatgo.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface MenuItemRepository extends JpaRepository<MenuItem, UUID> {
    // Additional query methods can be added as needed
    long countByCategory_Restaurant_Id(UUID restaurantId);
    Optional<MenuItem> findByCategory_IdAndNameIgnoreCase(UUID categoryId, String name);
}
