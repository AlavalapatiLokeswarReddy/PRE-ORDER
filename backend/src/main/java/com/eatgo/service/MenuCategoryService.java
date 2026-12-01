package com.eatgo.service;

import com.eatgo.dto.MenuCategoryDTO;
import com.eatgo.entity.MenuCategory;
import com.eatgo.mapper.MenuCategoryMapper;
import com.eatgo.repository.MenuCategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class MenuCategoryService {

    @Autowired
    private MenuCategoryRepository menuCategoryRepository;

    @Autowired
    private MenuCategoryMapper menuCategoryMapper;

    public MenuCategoryDTO createCategory(UUID restaurantId, MenuCategoryDTO dto) {
        MenuCategory category = menuCategoryMapper.toEntity(dto);
        com.eatgo.entity.Restaurant restaurant = new com.eatgo.entity.Restaurant();
        restaurant.setId(restaurantId);
        category.setRestaurant(restaurant);
        MenuCategory saved = menuCategoryRepository.save(category);
        return menuCategoryMapper.toDto(saved);
    }

    public List<MenuCategoryDTO> getCategoriesByRestaurant(UUID restaurantId) {
        return menuCategoryRepository.findByRestaurantId(restaurantId)
                .stream()
                .map(menuCategoryMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<MenuCategoryDTO> getCategory(UUID restaurantId, UUID categoryId) {
        return menuCategoryRepository.findByIdAndRestaurantId(categoryId, restaurantId)
                .map(menuCategoryMapper::toDto);
    }

    public MenuCategoryDTO updateCategory(UUID restaurantId, UUID categoryId, MenuCategoryDTO dto) {
        MenuCategory existing = menuCategoryRepository.findByIdAndRestaurantId(categoryId, restaurantId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        existing.setName(dto.getName());
        MenuCategory saved = menuCategoryRepository.save(existing);
        return menuCategoryMapper.toDto(saved);
    }

    public void deleteCategory(UUID restaurantId, UUID categoryId) {
        MenuCategory existing = menuCategoryRepository.findByIdAndRestaurantId(categoryId, restaurantId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        menuCategoryRepository.delete(existing);
    }
}
