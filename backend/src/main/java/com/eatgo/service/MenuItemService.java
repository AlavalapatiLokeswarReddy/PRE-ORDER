package com.eatgo.service;

import com.eatgo.dto.MenuItemDTO;
import com.eatgo.entity.MenuItem;
import com.eatgo.mapper.MenuItemMapper;
import com.eatgo.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class MenuItemService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private MenuItemMapper menuItemMapper;

    public MenuItemDTO createItem(UUID categoryId, MenuItemDTO dto) {
        MenuItem item = menuItemMapper.toEntity(dto);
        // set category reference (will be fetched lazily later)
        com.eatgo.entity.MenuCategory category = new com.eatgo.entity.MenuCategory();
        category.setId(categoryId);
        item.setCategory(category);
        MenuItem saved = menuItemRepository.save(item);
        return menuItemMapper.toDto(saved);
    }

    public List<MenuItemDTO> getItemsByCategory(UUID categoryId) {
        return menuItemRepository.findAll().stream()
                .filter(i -> i.getCategory() != null && categoryId.equals(i.getCategory().getId()))
                .map(menuItemMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<MenuItemDTO> getItem(UUID categoryId, UUID itemId) {
        return menuItemRepository.findById(itemId)
                .filter(i -> i.getCategory() != null && categoryId.equals(i.getCategory().getId()))
                .map(menuItemMapper::toDto);
    }

    public MenuItemDTO updateItem(UUID categoryId, UUID itemId, MenuItemDTO dto) {
        MenuItem existing = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("MenuItem not found"));
        if (existing.getCategory() == null || !categoryId.equals(existing.getCategory().getId())) {
            throw new IllegalArgumentException("MenuItem does not belong to the specified category");
        }
        existing.setName(dto.getName());
        existing.setDescription(dto.getDescription());
        existing.setPrice(dto.getPrice());
        existing.setImageUrl(dto.getImageUrl());
        existing.setFoodType(dto.getFoodType());
        existing.setPreparationTimeMinutes(dto.getPreparationTimeMinutes());
        MenuItem saved = menuItemRepository.save(existing);
        return menuItemMapper.toDto(saved);
    }

    public void deleteItem(UUID categoryId, UUID itemId) {
        MenuItem existing = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("MenuItem not found"));
        if (existing.getCategory() == null || !categoryId.equals(existing.getCategory().getId())) {
            throw new IllegalArgumentException("MenuItem does not belong to the specified category");
        }
        menuItemRepository.delete(existing);
    }
}
