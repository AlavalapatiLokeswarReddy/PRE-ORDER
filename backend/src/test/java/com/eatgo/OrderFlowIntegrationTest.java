package com.eatgo;

import com.eatgo.dto.*;
import com.eatgo.entity.OrderStatus;
import com.eatgo.entity.Role;
import com.eatgo.entity.User;
import com.eatgo.repository.RoleRepository;
import com.eatgo.repository.UserRepository;
import com.eatgo.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class OrderFlowIntegrationTest {

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private MenuCategoryService menuCategoryService;

    @Autowired
    private MenuItemService menuItemService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User testCustomer;
    private RestaurantDTO testRestaurant;
    private MenuItemDTO testMenuItem;

    @BeforeEach
    void setUp() {
        Role customerRole = roleRepository.findByName("CUSTOMER").orElseGet(() -> {
            Role r = new Role();
            r.setName("CUSTOMER");
            return roleRepository.save(r);
        });

        testCustomer = new User();
        testCustomer.setUsername("customer_" + UUID.randomUUID().toString().substring(0, 8));
        testCustomer.setEmail(testCustomer.getUsername() + "@test.com");
        testCustomer.setPassword(passwordEncoder.encode("secret"));
        testCustomer.setRoles(Set.of(customerRole));
        testCustomer = userRepository.save(testCustomer);

        RestaurantDTO restaurantDTO = new RestaurantDTO();
        restaurantDTO.setName("Pasta Palace");
        restaurantDTO.setDescription("Fresh handmade pasta");
        restaurantDTO.setAddress("123 Main St");
        restaurantDTO.setContactPhone("555-1234");
        restaurantDTO.setDefaultPreparationTimeMinutes(25);
        restaurantDTO.setGracePeriodMinutes(15);
        testRestaurant = restaurantService.createRestaurant(restaurantDTO);

        MenuCategoryDTO categoryDTO = new MenuCategoryDTO();
        categoryDTO.setName("Main Course");
        MenuCategoryDTO savedCategory = menuCategoryService.createCategory(UUID.fromString(testRestaurant.getId()), categoryDTO);

        MenuItemDTO itemDTO = new MenuItemDTO();
        itemDTO.setName("Spaghetti Carbonara");
        itemDTO.setDescription("Pancetta, egg, parmesan, black pepper");
        itemDTO.setPrice(new BigDecimal("18.50"));
        itemDTO.setPreparationTimeMinutes(20);
        testMenuItem = menuItemService.createItem(UUID.fromString(savedCategory.getId()), itemDTO);
    }

    @Test
    void testCompleteOrderLifecycle() {
        // 1. Customer creates order
        OrderDTO newOrder = new OrderDTO();
        newOrder.setCustomerId(testCustomer.getId().toString());
        newOrder.setRestaurantId(testRestaurant.getId());
        newOrder.setGroupSize(2);
        LocalDateTime arrivalTime = LocalDateTime.now().plusHours(1);
        newOrder.setExpectedArrivalTime(arrivalTime);

        OrderItemDTO orderItem = new OrderItemDTO();
        orderItem.setMenuItemId(UUID.fromString(testMenuItem.getId()));
        orderItem.setQuantity(2);
        orderItem.setPriceAtOrder(new BigDecimal("18.50"));
        newOrder.setItems(Collections.singletonList(orderItem));

        OrderDTO created = orderService.createOrder(newOrder);
        assertThat(created.getId()).isNotNull();
        assertThat(created.getStatus()).isEqualTo(OrderStatus.REQUESTED);
        // Commitment amount: 2 * 18.50 = 37 -> max(25% of 37, 50) = 50 INR = 5000 cents
        assertThat(created.getCommitmentAmountCents()).isEqualTo(5000L);

        UUID orderId = UUID.fromString(created.getId());

        // 2. Restaurant accepts order
        OrderDTO accepted = orderService.acceptOrder(orderId);
        assertThat(accepted.getStatus()).isEqualTo(OrderStatus.AWAITING_COMMITMENT);

        // 3. Customer confirms payment
        OrderDTO confirmed = orderService.confirmPayment(orderId);
        assertThat(confirmed.getStatus()).isEqualTo(OrderStatus.CONFIRMED);
        assertThat(confirmed.getPreparationStartTime()).isNotNull();
        // Preparation time = arrivalTime - estimatedPreparationTimeMinutes
        assertThat(confirmed.getPreparationStartTime())
                .isEqualToIgnoringNanos(arrivalTime.minusMinutes(confirmed.getEstimatedPreparationTimeMinutes()));

        // 4. Preparation scheduled -> started
        confirmed.setStatus(OrderStatus.PREPARATION_SCHEDULED);
        OrderDTO prepStarted = orderService.startPreparation(orderId);
        assertThat(prepStarted.getStatus()).isEqualTo(OrderStatus.PREPARATION_STARTED);

        // 5. Restaurant marks ready
        OrderDTO ready = orderService.markReady(orderId);
        assertThat(ready.getStatus()).isEqualTo(OrderStatus.READY);

        // 6. Customer arrives
        OrderDTO arrived = orderService.customerArrived(orderId);
        assertThat(arrived.getStatus()).isEqualTo(OrderStatus.CUSTOMER_ARRIVED);

        // 7. Complete order
        OrderDTO completed = orderService.completeOrder(orderId);
        assertThat(completed.getStatus()).isEqualTo(OrderStatus.COMPLETED);

        // 8. Verify order query by restaurant
        var restaurantOrders = orderService.getOrdersByRestaurant(UUID.fromString(testRestaurant.getId()), OrderStatus.COMPLETED);
        assertThat(restaurantOrders).hasSize(1);
        assertThat(restaurantOrders.get(0).getId()).isEqualTo(orderId.toString());
    }
}
