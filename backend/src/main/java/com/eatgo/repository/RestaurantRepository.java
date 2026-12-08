package com.eatgo.repository;

import com.eatgo.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface RestaurantRepository extends JpaRepository<Restaurant, UUID> {
    Optional<Restaurant> findByName(String name);
    Optional<Restaurant> findByNameIgnoreCase(String name);
}
