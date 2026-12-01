package com.eatgo.service;

import com.eatgo.entity.MenuItem;
import com.eatgo.entity.OrderItem;
import com.eatgo.entity.Restaurant;
import com.eatgo.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PreparationTimeEstimationServiceTest {

    private OrderRepository orderRepository;
    private PreparationTimeEstimationService service;

    @BeforeEach
    void setUp() {
        orderRepository = Mockito.mock(OrderRepository.class);
        service = new PreparationTimeEstimationService(orderRepository);
    }

    private OrderItem createItem(String name, Integer prepTimeMinutes, int quantity) {
        MenuItem menuItem = new MenuItem();
        menuItem.setName(name);
        menuItem.setPrice(new BigDecimal("150.00"));
        menuItem.setPreparationTimeMinutes(prepTimeMinutes);

        OrderItem orderItem = new OrderItem();
        orderItem.setMenuItem(menuItem);
        orderItem.setQuantity(quantity);
        return orderItem;
    }

    @Test
    void testFallbackToPhase1BaselineWhenNoPrepTimesOrRestaurant() {
        List<OrderItem> items = new ArrayList<>();
        items.add(createItem("Basic Meal", null, 1));

        // When no prep times on items and restaurant is null, should use 18-minute Phase 1 baseline
        int estimated = service.calculateEstimatedMinutes(null, items, 0);
        assertThat(estimated).isEqualTo(PreparationTimeEstimationService.PHASE1_BASELINE_MINUTES);
        assertThat(estimated).isEqualTo(18);
    }

    @Test
    void testCriticalPathSelectsMaximumItemPreparationTime() {
        List<OrderItem> items = new ArrayList<>();
        // Biryani takes 25 mins, Salad takes 10 mins, Drink takes 5 mins
        items.add(createItem("Biryani", 25, 1));
        items.add(createItem("Salad", 10, 1));
        items.add(createItem("Drink", 5, 1));

        // Base = max(25, 10, 5) = 25
        // Additional quantity: total = 3 -> (3 - 1) * 2 = +4 mins
        // Active orders: 0 -> +0 mins
        // Total = 25 + 4 = 29 mins
        int estimated = service.calculateEstimatedMinutes(null, items, 0);
        assertThat(estimated).isEqualTo(29);
    }

    @Test
    void testQuantityIncrementsCappedAtMax() {
        List<OrderItem> items = new ArrayList<>();
        // Single dish with huge batch: 20 portions
        items.add(createItem("Sandwich", 15, 20));

        // Base = 15
        // Total quantity = 20 -> (20 - 1) * 2 = 38, but capped at MAX_QUANTITY_INCREMENT_MINUTES (16)
        // Active orders: 0 -> +0 mins
        // Total = 15 + 16 = 31 mins
        int estimated = service.calculateEstimatedMinutes(null, items, 0);
        assertThat(estimated).isEqualTo(31);
    }

    @Test
    void testKitchenWorkloadQueueDelay() {
        List<OrderItem> items = new ArrayList<>();
        items.add(createItem("Burger", 15, 1));

        // Base = 15
        // Quantity = 1 -> +0 mins
        // 3 active kitchen orders -> 3 * 3 = +9 mins
        // Total = 15 + 9 = 24 mins
        int estimated = service.calculateEstimatedMinutes(null, items, 3);
        assertThat(estimated).isEqualTo(24);
    }

    @Test
    void testWorkloadDelayCappedAtMaximum() {
        List<OrderItem> items = new ArrayList<>();
        items.add(createItem("Burger", 15, 1));

        // 20 active kitchen orders -> 20 * 3 = 60, but capped at MAX_QUEUE_LOAD_MINUTES (30)
        // Total = 15 + 30 = 45 mins
        int estimated = service.calculateEstimatedMinutes(null, items, 20);
        assertThat(estimated).isEqualTo(45);
    }

    @Test
    void testRestaurantDefaultUsedWhenItemTimesMissing() {
        Restaurant restaurant = new Restaurant();
        restaurant.setDefaultPreparationTimeMinutes(22);

        List<OrderItem> items = new ArrayList<>();
        items.add(createItem("Custom Item", null, 1));

        int estimated = service.calculateEstimatedMinutes(restaurant, items, 0);
        assertThat(estimated).isEqualTo(22);
    }
}
