package com.eatgo.service;

import com.eatgo.entity.OrderItem;
import com.eatgo.entity.OrderStatus;
import com.eatgo.entity.Restaurant;
import com.eatgo.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * Service for calculating explainable, deterministic food preparation waiting-time estimates.
 *
 * Algorithm Details (Rule 4):
 * 1. Base Cooking Time (Critical Path): Kitchens prepare dishes concurrently. Base time is the maximum
 *    preparation time among the selected dishes. If dish prep times are not configured, falls back to
 *    the restaurant default or the Phase 1 empirical baseline of 18 minutes.
 * 2. Quantity Batch Increment: High quantities occupy kitchen burners and prep stations. Each additional
 *    portion beyond the 1st adds +2 minutes (capped at 16 minutes to account for batch cooking efficiency).
 * 3. Kitchen Workload / Queue Delay: Each active order currently in the kitchen (CONFIRMED or
 *    PREPARATION_STARTED) adds +3 minutes of queue waiting time (capped at 30 minutes).
 *
 * This produces an honest, explainable estimate without arbitrary random numbers or unverified ML models.
 */
@Service
public class PreparationTimeEstimationService {

    private static final Logger log = LoggerFactory.getLogger(PreparationTimeEstimationService.class);

    public static final int PHASE1_BASELINE_MINUTES = 18;
    public static final int MINUTES_PER_ADDITIONAL_PORTION = 2;
    public static final int MAX_QUANTITY_INCREMENT_MINUTES = 16;
    public static final int MINUTES_PER_ACTIVE_KITCHEN_ORDER = 3;
    public static final int MAX_QUEUE_LOAD_MINUTES = 30;

    private final OrderRepository orderRepository;

    public PreparationTimeEstimationService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    /**
     * Calculates the estimated preparation and waiting time in minutes for an order.
     *
     * @param restaurant The restaurant fulfilling the order (may be null)
     * @param items The items in the order
     * @param activeKitchenOrders The number of currently active orders in the kitchen
     * @return Estimated waiting time in minutes
     */
    public int calculateEstimatedMinutes(Restaurant restaurant, Collection<OrderItem> items, long activeKitchenOrders) {
        // 1. Determine base critical-path preparation time
        int maxItemPrepTime = 0;
        int totalQuantity = 0;

        if (items != null) {
            for (OrderItem item : items) {
                int qty = (item.getQuantity() != null && item.getQuantity() > 0) ? item.getQuantity() : 1;
                totalQuantity += qty;

                if (item.getMenuItem() != null && item.getMenuItem().getPreparationTimeMinutes() != null) {
                    int itemPrep = item.getMenuItem().getPreparationTimeMinutes();
                    if (itemPrep > maxItemPrepTime) {
                        maxItemPrepTime = itemPrep;
                    }
                }
            }
        }

        int baseMinutes;
        if (maxItemPrepTime > 0) {
            baseMinutes = maxItemPrepTime;
        } else if (restaurant != null && restaurant.getDefaultPreparationTimeMinutes() != null && restaurant.getDefaultPreparationTimeMinutes() > 0) {
            baseMinutes = restaurant.getDefaultPreparationTimeMinutes();
        } else {
            baseMinutes = PHASE1_BASELINE_MINUTES;
        }

        // 2. Additional portion batch increment
        int quantityIncrement = 0;
        if (totalQuantity > 1) {
            quantityIncrement = Math.min((totalQuantity - 1) * MINUTES_PER_ADDITIONAL_PORTION, MAX_QUANTITY_INCREMENT_MINUTES);
        }

        // 3. Workload queue delay
        int queueDelay = (int) Math.min(Math.max(0, activeKitchenOrders) * MINUTES_PER_ACTIVE_KITCHEN_ORDER, MAX_QUEUE_LOAD_MINUTES);

        int totalEstimatedMinutes = baseMinutes + quantityIncrement + queueDelay;

        log.debug("Preparation estimate: base={}, quantityIncrement={}, queueDelay={} (activeOrders={}) -> total={}",
                baseMinutes, quantityIncrement, queueDelay, activeKitchenOrders, totalEstimatedMinutes);

        return totalEstimatedMinutes;
    }

    /**
     * Helper to compute estimate for a given restaurant UUID and items, querying current active orders from DB.
     */
    public int calculateEstimatedMinutesForRestaurant(Restaurant restaurant, Collection<OrderItem> items) {
        long activeOrders = 0;
        if (restaurant != null && restaurant.getId() != null) {
            activeOrders = countActiveKitchenOrders(restaurant.getId());
        }
        return calculateEstimatedMinutes(restaurant, items, activeOrders);
    }

    /**
     * Counts orders that are currently waiting or cooking in the kitchen (CONFIRMED or PREPARATION_STARTED).
     */
    public long countActiveKitchenOrders(UUID restaurantId) {
        if (restaurantId == null) {
            return 0;
        }
        return orderRepository.countByRestaurantIdAndStatusIn(
                restaurantId,
                List.of(OrderStatus.CONFIRMED, OrderStatus.PREPARATION_STARTED)
        );
    }
}
