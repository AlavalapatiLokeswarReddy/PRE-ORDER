package com.eatgo.service;

import com.eatgo.dto.OrderDTO;
import com.eatgo.dto.OrderItemDTO;
import com.eatgo.entity.Order;
import com.eatgo.entity.OrderItem;
import com.eatgo.entity.OrderStatus;
import com.eatgo.entity.User;
import com.eatgo.mapper.OrderMapper;
import com.eatgo.repository.MenuItemRepository;
import com.eatgo.repository.OrderItemRepository;
import com.eatgo.repository.OrderRepository;
import com.eatgo.repository.RestaurantRepository;
import com.eatgo.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private OrderMapper orderMapper;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.eatgo.repository.OrderStatusHistoryRepository orderStatusHistoryRepository;

    @Autowired
    private PreparationTimeEstimationService preparationTimeEstimationService;

    private void ensureCustomerOwns(User customer) {
        org.springframework.security.core.Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getAuthorities().stream().anyMatch(authority ->
                        "ROLE_ADMIN".equals(authority.getAuthority()) || "ADMIN".equals(authority.getAuthority()))) {
            return;
        }
        boolean customerAccount = authentication.getAuthorities().stream().anyMatch(authority ->
                "ROLE_CUSTOMER".equals(authority.getAuthority()) || "CUSTOMER".equals(authority.getAuthority()));
        if (customerAccount && !authentication.getName().equalsIgnoreCase(customer.getUsername())) {
            throw new org.springframework.security.access.AccessDeniedException("You can only access your own orders");
        }
    }

    private void recordStatusChange(Order order, OrderStatus fromStatus, OrderStatus toStatus, String notes) {
        com.eatgo.entity.OrderStatusHistory history = new com.eatgo.entity.OrderStatusHistory();
        history.setOrder(order);
        history.setFromStatus(fromStatus);
        history.setToStatus(toStatus);
        history.setChangedAt(LocalDateTime.now());
        history.setNotes(notes);

        String changedBy = "SYSTEM";
        try {
            org.springframework.security.core.Authentication auth =
                    org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getName() != null && !auth.getName().isEmpty()) {
                changedBy = auth.getName();
            }
        } catch (Exception ignored) {}
        history.setChangedBy(changedBy);

        orderStatusHistoryRepository.save(history);
    }

    public OrderDTO mapToEnrichedDto(Order order) {
        if (order == null) {
            return null;
        }
        OrderDTO dto = orderMapper.toDto(order);
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            BigDecimal subtotal = order.getItems().stream()
                    .map(i -> (i.getPriceAtOrder() != null ? i.getPriceAtOrder() : BigDecimal.ZERO)
                            .multiply(BigDecimal.valueOf(i.getQuantity() != null ? i.getQuantity() : 1)))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            dto.setSubtotal(subtotal);

            long commitmentCents = order.getCommitmentAmountCents() != null ? order.getCommitmentAmountCents() : 0L;
            BigDecimal deposit = BigDecimal.valueOf(commitmentCents)
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            dto.setCommitmentDeposit(deposit);

            BigDecimal remaining = subtotal.subtract(deposit);
            if (remaining.compareTo(BigDecimal.ZERO) < 0) {
                remaining = BigDecimal.ZERO;
            }
            dto.setRemainingPayable(remaining);
        }
        if (order.getEstimatedPreparationTimeMinutes() != null) {
            dto.setEstimatedPreparationTimeMinutes(order.getEstimatedPreparationTimeMinutes());
        }
        return dto;
    }

    public OrderDTO createOrder(OrderDTO orderDTO) {
        if (orderDTO.getItems() == null || orderDTO.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cannot create order without any items");
        }

        Order order = orderMapper.toEntity(orderDTO);
        com.eatgo.entity.User customer = userRepository.findById(UUID.fromString(orderDTO.getCustomerId()))
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + orderDTO.getCustomerId()));
        ensureCustomerOwns(customer);
        order.setCustomer(customer);
        com.eatgo.entity.Restaurant restaurant = restaurantRepository.findById(UUID.fromString(orderDTO.getRestaurantId()))
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + orderDTO.getRestaurantId()));
        order.setRestaurant(restaurant);
        order.setStatus(OrderStatus.REQUESTED);
        order.setCreatedAt(LocalDateTime.now());
        final Order savedOrder = orderRepository.save(order);

        // Process and save items — strictly resolve prices from database
        List<OrderItem> items = orderDTO.getItems().stream().map(dto -> {
            OrderItem item = orderMapper.toItemEntity(dto);
            item.setOrder(savedOrder);
            com.eatgo.entity.MenuItem menuItem = menuItemRepository.findById(dto.getMenuItemId())
                    .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + dto.getMenuItemId()));
            item.setMenuItem(menuItem);

            // Always enforce DB price — NEVER trust client-submitted price
            if (menuItem.getPrice() == null || menuItem.getPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Invalid price configured for menu item: " + menuItem.getName());
            }
            item.setPriceAtOrder(menuItem.getPrice());

            // Reject negative/zero quantities explicitly; default null to 1
            if (dto.getQuantity() != null && dto.getQuantity() <= 0) {
                throw new IllegalArgumentException("Item quantity must be at least 1 for: " + menuItem.getName());
            }
            int quantity = dto.getQuantity() != null ? dto.getQuantity() : 1;
            item.setQuantity(quantity);

            return item;
        }).collect(Collectors.toList());

        orderItemRepository.saveAll(items);
        savedOrder.setItems(items.stream().collect(Collectors.toSet()));

        // Accurate monetary calculation:
        // Item total = Food price * Quantity
        // Subtotal = Sum of all item totals
        BigDecimal subtotal = items.stream()
                .map(i -> i.getPriceAtOrder().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Commitment deposit: max(25% of subtotal, ₹50)
        BigDecimal depositRupees = subtotal.multiply(new BigDecimal("0.25"))
                .setScale(0, RoundingMode.HALF_UP)
                .max(new BigDecimal("50"));
        long commitmentCents = depositRupees.multiply(new BigDecimal("100")).longValueExact();
        savedOrder.setCommitmentAmountCents(commitmentCents);

        // Calculate explainable estimated preparation time
        int estimatedMinutes = preparationTimeEstimationService.calculateEstimatedMinutesForRestaurant(savedOrder.getRestaurant(), items);
        savedOrder.setEstimatedPreparationTimeMinutes(estimatedMinutes);

        Order finalOrder = orderRepository.save(savedOrder);

        // Notify restaurant of new requested order
        notificationService.sendNewOrderNotification(finalOrder);
        recordStatusChange(finalOrder, null, OrderStatus.REQUESTED, "Customer submitted pre-order");

        return mapToEnrichedDto(finalOrder);
    }

    public OrderDTO acceptOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.REQUESTED) {
            throw new IllegalStateException("Order cannot be accepted in status " + order.getStatus());
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.AWAITING_COMMITMENT);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.AWAITING_COMMITMENT, "Kitchen accepted order; awaiting commitment payment");
        notificationService.sendOrderAcceptedNotification(saved);
        return mapToEnrichedDto(saved);
    }

    public OrderDTO confirmPayment(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ensureCustomerOwns(order.getCustomer());
        if (order.getStatus() != OrderStatus.AWAITING_COMMITMENT && order.getStatus() != OrderStatus.ACCEPTED) {
            throw new IllegalStateException("Order cannot be paid in status: " + order.getStatus());
        }
        boolean success = paymentService.processPayment(orderId.toString().hashCode() & 0xffffffffL, order.getCommitmentAmountCents());
        if (!success) {
            throw new IllegalStateException("Payment failed");
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus("PAID");
        order.setRefundStatus("REFUNDABLE_BEFORE_PREPARATION");
        order.setUpdatedAt(LocalDateTime.now());

        // Dynamic, explainable preparation estimation
        int prepMinutes = (order.getEstimatedPreparationTimeMinutes() != null && order.getEstimatedPreparationTimeMinutes() > 0)
                ? order.getEstimatedPreparationTimeMinutes()
                : preparationTimeEstimationService.calculateEstimatedMinutesForRestaurant(order.getRestaurant(), order.getItems());
        order.setEstimatedPreparationTimeMinutes(prepMinutes);

        LocalDateTime start = order.getExpectedArrivalTime().minusMinutes(prepMinutes);
        order.setPreparationStartTime(start);

        // Build kitchen notification
        String customerName = order.getCustomer() != null ? order.getCustomer().getUsername() : "Customer";
        String customerCode = order.getCustomer() != null ? order.getCustomer().getCustomerCode() : "";
        String kitchenMsg = String.format(
                "Payment completed — Customer %s (%s) has confirmed the pre-order. Please start preparing the order.",
                customerName, customerCode);
        order.setKitchenNotification(kitchenMsg);
        order.setCustomerNotification(null);

        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.CONFIRMED, "Commitment payment confirmed as PAID; scheduled for cooking");
        notificationService.sendPaymentConfirmedKitchenNotification(saved, kitchenMsg);
        return mapToEnrichedDto(saved);
    }

    /**
     * DEMO MODE — disabled. In production, this sends preparation reminders 30 min before start.
     */
    // @Scheduled(fixedDelay = 60000)
    public void sendPreparationReminders() {
        // Disabled for demo — orders will not auto-transition to PREPARATION_SCHEDULED
    }

    /**
     * DEMO MODE — disabled. In production, this enforces NO_SHOW after grace period.
     */
    // @Scheduled(fixedDelay = 60000)
    public void enforceGracePeriod() {
        // Disabled for demo — orders will never auto-transition to NO_SHOW
    }

    public OrderDTO startPreparation(UUID orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.PREPARATION_SCHEDULED && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new IllegalStateException("Cannot start preparation unless confirmed or scheduled, current: " + order.getStatus());
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.PREPARATION_STARTED);
        order.setRefundStatus("NON_REFUNDABLE");
        order.setUpdatedAt(LocalDateTime.now());

        // Customer notification — commitment is now non-refundable
        String prepStartedMsg = "Your order is now being prepared. Your commitment amount is no longer refundable.";
        order.setCustomerNotification(prepStartedMsg);
        order.setKitchenNotification(null);

        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.PREPARATION_STARTED, "Chef started cooking. Commitment deposit is now non-refundable.");
        notificationService.sendPreparationStartedCustomerNotification(saved, prepStartedMsg);
        return mapToEnrichedDto(saved);
    }

    public OrderDTO markReady(UUID orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.PREPARATION_STARTED) {
            throw new IllegalStateException("Order not in preparation");
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.READY);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.READY, "Order marked ready for pickup / table");
        notificationService.sendReadyNotification(saved);
        return mapToEnrichedDto(saved);
    }

    public OrderDTO customerArrived(UUID orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ensureCustomerOwns(order.getCustomer());
        if (order.getStatus() != OrderStatus.READY) {
            throw new IllegalStateException("Order not ready yet");
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.CUSTOMER_ARRIVED);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.CUSTOMER_ARRIVED, "Customer arrived at restaurant");
        return mapToEnrichedDto(saved);
    }

    public OrderDTO completeOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.CUSTOMER_ARRIVED) {
            throw new IllegalStateException("Order not arrived yet");
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.COMPLETED);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.COMPLETED, "Order completed and ticket closed");
        return mapToEnrichedDto(saved);
    }

    public OrderDTO getOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));
        ensureCustomerOwns(order.getCustomer());
        return mapToEnrichedDto(order);
    }

    public List<OrderDTO> getOrdersByCustomer(UUID customerId) {
        userRepository.findById(customerId).ifPresent(this::ensureCustomerOwns);
        org.springframework.security.core.Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()
                && authentication.getAuthorities().stream().anyMatch(authority ->
                        "ROLE_CUSTOMER".equals(authority.getAuthority()) || "CUSTOMER".equals(authority.getAuthority()))
                && userRepository.findByUsernameIgnoreCase(authentication.getName())
                        .filter(user -> user.getId().equals(customerId)).isEmpty()) {
            throw new org.springframework.security.access.AccessDeniedException("You can only access your own orders");
        }
        return orderRepository.findByCustomerId(customerId).stream()
                .map(this::mapToEnrichedDto)
                .collect(Collectors.toList());
    }

    public List<OrderDTO> getOrdersByRestaurant(UUID restaurantId, OrderStatus status) {
        List<Order> orders = (status != null)
                ? orderRepository.findByRestaurantIdAndStatus(restaurantId, status)
                : orderRepository.findByRestaurantId(restaurantId);
        return orders.stream()
                .map(this::mapToEnrichedDto)
                .collect(Collectors.toList());
    }

    public OrderDTO rejectOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.REQUESTED) {
            throw new IllegalStateException("Order cannot be rejected in status " + order.getStatus());
        }
        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.REJECTED);
        order.setUpdatedAt(LocalDateTime.now());
        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.REJECTED, "Order rejected by kitchen");
        notificationService.sendOrderRejectedNotification(saved);
        return mapToEnrichedDto(saved);
    }

    public OrderDTO cancelOrder(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        ensureCustomerOwns(order.getCustomer());
        if (order.getStatus() == OrderStatus.COMPLETED || order.getStatus() == OrderStatus.NO_SHOW || order.getStatus() == OrderStatus.REJECTED) {
            throw new IllegalStateException("Cannot cancel order in status " + order.getStatus());
        }
        // Block cancellation once preparation has started — commitment is non-refundable
        if (order.getStatus() == OrderStatus.PREPARATION_STARTED
                || order.getStatus() == OrderStatus.READY
                || order.getStatus() == OrderStatus.CUSTOMER_ARRIVED) {
            throw new IllegalStateException(
                    "Commitment is non-refundable after preparation starts. Cancellation is no longer allowed.");
        }

        boolean wasConfirmed = (order.getStatus() == OrderStatus.CONFIRMED
                || order.getStatus() == OrderStatus.PREPARATION_SCHEDULED);

        OrderStatus previousStatus = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED_BEFORE_PREPARATION);
        order.setUpdatedAt(LocalDateTime.now());

        // If payment was made, mark as refunded
        if (wasConfirmed || "PAID".equals(order.getPaymentStatus())) {
            order.setPaymentStatus("REFUNDED");
            order.setRefundStatus("COMPLETED");
            double refundAmount = (order.getCommitmentAmountCents() != null ? order.getCommitmentAmountCents() : 0) / 100.0;
            String refundMsg = String.format(
                    "Your order has been cancelled. Your commitment deposit of ₹%.0f has been refunded.", refundAmount);
            order.setCustomerNotification(refundMsg);
            notificationService.sendCancellationRefundNotification(order);
        }

        Order saved = orderRepository.save(order);
        recordStatusChange(saved, previousStatus, OrderStatus.CANCELLED_BEFORE_PREPARATION, "Customer cancelled order before food preparation");
        return mapToEnrichedDto(saved);
    }
}
