package com.eatgo.mapper;

import com.eatgo.dto.MenuItemDTO;
import com.eatgo.entity.MenuItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface MenuItemMapper {
    MenuItemMapper INSTANCE = Mappers.getMapper(MenuItemMapper.class);

    @Mapping(source = "category.id", target = "categoryId")
    MenuItemDTO toDto(MenuItem entity);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "category", ignore = true) // set in service
    MenuItem toEntity(MenuItemDTO dto);
}
