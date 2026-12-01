package com.eatgo.mapper;

import com.eatgo.dto.OrderDTO;
import com.eatgo.dto.OrderItemDTO;
import com.eatgo.entity.Order;
import com.eatgo.entity.OrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface OrderMapper {
    OrderMapper INSTANCE = Mappers.getMapper(OrderMapper.class);

    @Mapping(source = "customer.id", target = "customerId")
    @Mapping(source = "customer.username", target = "customerName")
    @Mapping(source = "customer.customerCode", target = "customerCode")
    @Mapping(source = "restaurant.id", target = "restaurantId")
    @Mapping(source = "restaurant.name", target = "restaurantName")
    @Mapping(source = "items", target = "items")
    OrderDTO toDto(Order order);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "restaurant", ignore = true)
    @Mapping(target = "items", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "statusHistory", ignore = true)
    @Mapping(target = "payment", ignore = true)
    Order toEntity(OrderDTO dto);

    // Mapping for OrderItem
    @Mapping(source = "menuItem.id", target = "menuItemId")
    @Mapping(source = "menuItem.name", target = "menuItemName")
    OrderItemDTO toItemDto(OrderItem item);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "order", ignore = true)
    @Mapping(target = "menuItem", ignore = true)
    OrderItem toItemEntity(OrderItemDTO dto);
}
