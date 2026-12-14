package com.eatgo.service;

import com.eatgo.dto.RestaurantDTO;
import com.eatgo.dto.RestaurantMenuDTO;
import com.eatgo.dto.MenuCategoryDTO;
import com.eatgo.dto.MenuItemDTO;
import com.eatgo.entity.Restaurant;
import com.eatgo.mapper.MenuCategoryMapper;
import com.eatgo.mapper.MenuItemMapper;
import com.eatgo.repository.MenuCategoryRepository;
import com.eatgo.repository.MenuItemRepository;
import com.eatgo.mapper.RestaurantMapper;
import com.eatgo.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class RestaurantService {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private RestaurantMapper restaurantMapper;

    @Autowired
    private MenuCategoryRepository menuCategoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private MenuCategoryMapper menuCategoryMapper;

    @Autowired
    private MenuItemMapper menuItemMapper;

    public RestaurantDTO createRestaurant(RestaurantDTO dto) {
        Restaurant restaurant = restaurantMapper.toEntity(dto);
        Restaurant saved = restaurantRepository.save(restaurant);
        return restaurantMapper.toDto(saved);
    }

    public List<RestaurantDTO> getAllRestaurants() {
        return restaurantRepository.findAll()
                .stream()
                .map(restaurantMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<RestaurantDTO> getRestaurantById(UUID id) {
        return restaurantRepository.findById(id).map(restaurantMapper::toDto);
    }

    public Optional<RestaurantMenuDTO> getRestaurantMenu(UUID id) {
        return restaurantRepository.findById(id).map(restaurant -> {
            List<MenuCategoryDTO> categories = menuCategoryRepository.findByRestaurantId(id)
                    .stream().map(menuCategoryMapper::toDto).collect(Collectors.toList());
            List<MenuItemDTO> items = menuItemRepository.findByCategory_Restaurant_Id(id)
                    .stream().map(menuItemMapper::toDto).collect(Collectors.toList());
            return new RestaurantMenuDTO(restaurantMapper.toDto(restaurant), categories, items);
        });
    }

    public RestaurantDTO updateRestaurant(UUID id, RestaurantDTO dto) {
        Restaurant existing = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));
        // Update fields (simple copy)
        existing.setName(dto.getName());
        existing.setDescription(dto.getDescription());
        existing.setAddress(dto.getAddress());
        existing.setContactPhone(dto.getContactPhone());
        existing.setDefaultPreparationTimeMinutes(dto.getDefaultPreparationTimeMinutes());
        existing.setGracePeriodMinutes(dto.getGracePeriodMinutes());
        Restaurant saved = restaurantRepository.save(existing);
        return restaurantMapper.toDto(saved);
    }

    public void deleteRestaurant(UUID id) {
        restaurantRepository.deleteById(id);
    }
}
