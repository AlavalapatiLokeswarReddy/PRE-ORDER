package com.eatgo.mapper;

import com.eatgo.dto.MenuCategoryDTO;
import com.eatgo.entity.MenuCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface MenuCategoryMapper {
    MenuCategoryMapper INSTANCE = Mappers.getMapper(MenuCategoryMapper.class);

    @Mapping(source = "restaurant.id", target = "restaurantId")
    MenuCategoryDTO toDto(MenuCategory entity);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "restaurant", ignore = true) // set in service
    @Mapping(target = "items", ignore = true)
    MenuCategory toEntity(MenuCategoryDTO dto);
}
