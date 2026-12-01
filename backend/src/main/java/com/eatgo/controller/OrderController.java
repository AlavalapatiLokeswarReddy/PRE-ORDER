package com.eatgo.controller;

import com.eatgo.dto.OrderDTO;
import com.eatgo.entity.OrderStatus;
import com.eatgo.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<OrderDTO> createOrder(@Valid @RequestBody OrderDTO orderDTO) {
        return ResponseEntity.ok(orderService.createOrder(orderDTO));
    }

    @GetMapping("/{orderId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> getOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.getOrder(orderId));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<List<OrderDTO>> getOrdersByCustomer(@PathVariable UUID customerId) {
        return ResponseEntity.ok(orderService.getOrdersByCustomer(customerId));
    }

    @GetMapping("/restaurant/{restaurantId}")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<List<OrderDTO>> getOrdersByRestaurant(
            @PathVariable UUID restaurantId,
            @RequestParam(required = false) OrderStatus status) {
        return ResponseEntity.ok(orderService.getOrdersByRestaurant(restaurantId, status));
    }

    @PostMapping("/{orderId}/accept")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> acceptOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.acceptOrder(orderId));
    }

    @PostMapping("/{orderId}/reject")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> rejectOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.rejectOrder(orderId));
    }

    @PostMapping("/{orderId}/pay")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<OrderDTO> confirmPayment(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.confirmPayment(orderId));
    }

    @PostMapping("/{orderId}/start-prep")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> startPreparation(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.startPreparation(orderId));
    }

    @PostMapping("/{orderId}/ready")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> markReady(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.markReady(orderId));
    }

    @PostMapping("/{orderId}/arrive")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public ResponseEntity<OrderDTO> customerArrived(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.customerArrived(orderId));
    }

    @PostMapping("/{orderId}/complete")
    @PreAuthorize("hasAnyRole('RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> completeOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.completeOrder(orderId));
    }

    @PostMapping("/{orderId}/cancel")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'RESTAURANT', 'CHEF', 'STAFF', 'ADMIN')")
    public ResponseEntity<OrderDTO> cancelOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.cancelOrder(orderId));
    }
}
