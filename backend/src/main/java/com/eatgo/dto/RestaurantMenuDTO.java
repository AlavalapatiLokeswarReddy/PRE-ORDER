package com.eatgo.dto;

import java.util.List;

/** A compact payload for rendering a restaurant menu in one request. */
public class RestaurantMenuDTO {
    private RestaurantDTO restaurant;
    private List<MenuCategoryDTO> categories;
    private List<MenuItemDTO> items;

    public RestaurantMenuDTO() {}

    public RestaurantMenuDTO(RestaurantDTO restaurant, List<MenuCategoryDTO> categories, List<MenuItemDTO> items) {
        this.restaurant = restaurant;
        this.categories = categories;
        this.items = items;
    }

    public RestaurantDTO getRestaurant() { return restaurant; }
    public void setRestaurant(RestaurantDTO restaurant) { this.restaurant = restaurant; }
    public List<MenuCategoryDTO> getCategories() { return categories; }
    public void setCategories(List<MenuCategoryDTO> categories) { this.categories = categories; }
    public List<MenuItemDTO> getItems() { return items; }
    public void setItems(List<MenuItemDTO> items) { this.items = items; }
}
