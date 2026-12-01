package com.eatgo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class OrderItemDTO {
    private String id;
    @NotNull
    private UUID menuItemId;
    private String menuItemName;
    @NotNull
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;
    private java.math.BigDecimal priceAtOrder;
    // getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public UUID getMenuItemId() { return menuItemId; }
    public void setMenuItemId(UUID menuItemId) { this.menuItemId = menuItemId; }
    public String getMenuItemName() { return menuItemName; }
    public void setMenuItemName(String menuItemName) { this.menuItemName = menuItemName; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public java.math.BigDecimal getPriceAtOrder() { return priceAtOrder; }
    public void setPriceAtOrder(java.math.BigDecimal priceAtOrder) { this.priceAtOrder = priceAtOrder; }
}
