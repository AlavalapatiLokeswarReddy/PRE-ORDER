package com.eatgo.config;

import com.eatgo.entity.MenuCategory;
import com.eatgo.entity.MenuItem;
import com.eatgo.entity.Restaurant;
import com.eatgo.entity.Role;
import com.eatgo.entity.User;
import com.eatgo.repository.MenuCategoryRepository;
import com.eatgo.repository.MenuItemRepository;
import com.eatgo.repository.RestaurantRepository;
import com.eatgo.repository.RoleRepository;
import com.eatgo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Set;

@Configuration
@Profile("prod")
@ConditionalOnProperty(name = "APP_BOOTSTRAP_DEMO_DATA", havingValue = "true")
public class ProductionBootstrap {

    @Bean
    CommandLineRunner bootstrapDemoData(
            RestaurantRepository restaurants,
            MenuCategoryRepository categories,
            MenuItemRepository items,
            RoleRepository roles,
            UserRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${INITIAL_CHEF_USERNAME:chef}") String chefUsername,
            @Value("${INITIAL_CHEF_PASSWORD:}") String chefPassword) {
        return args -> seed(restaurants, categories, items, roles, users, passwordEncoder, chefUsername, chefPassword);
    }

    @Transactional
    void seed(RestaurantRepository restaurants,
              MenuCategoryRepository categories,
              MenuItemRepository items,
              RoleRepository roles,
              UserRepository users,
              PasswordEncoder passwordEncoder,
              String chefUsername,
              String chefPassword) {
        Restaurant restaurant = restaurants.findByNameIgnoreCase("Reddy Gari Vindu").orElseGet(() -> {
            Restaurant value = new Restaurant();
            value.setName("Reddy Gari Vindu");
            value.setDescription("Where tradition meets taste. Freshly prepared meals, ready when you arrive.");
            value.setAddress("Near Maruthi Mega City, near Pulla Reddy Engineering College, Kalluru, Andhra Pradesh");
            value.setDefaultPreparationTimeMinutes(30);
            value.setGracePeriodMinutes(15);
            return restaurants.save(value);
        });

        addCategory(categories, items, restaurant, "Soups",
                new Dish("Sweet Corn Soup", "99", 10),
                new Dish("Lemon Coriander Soup", "99", 10),
                new Dish("Chicken Manchow Soup", "119", 12));
        addCategory(categories, items, restaurant, "Starters",
                new Dish("Crispy Corn", "149", 12),
                new Dish("Paneer Starter", "189", 15),
                new Dish("Chicken Lollipop (5 pcs)", "229", 20));
        addCategory(categories, items, restaurant, "Biryanis",
                new Dish("Chicken Dum Biryani (Regular)", "229", 30),
                new Dish("Mutton Dum Biryani (Regular)", "299", 35),
                new Dish("Veg Biryani", "179", 25));

        if (chefUsername != null && !chefUsername.isBlank()
                && chefPassword != null && !chefPassword.isBlank()
                && users.findByUsernameIgnoreCase(chefUsername.trim()).isEmpty()) {
            Role staffRole = role(roles, "STAFF");
            Role restaurantRole = role(roles, "RESTAURANT");
            Role chefRole = role(roles, "CHEF");
            User chef = new User();
            chef.setUsername(chefUsername.trim());
            chef.setEmail("kitchen@eatgo.invalid");
            chef.setPassword(passwordEncoder.encode(chefPassword));
            chef.setCustomerCode("STAFF-2001");
            chef.setRoles(Set.of(staffRole, restaurantRole, chefRole));
            users.save(chef);
        }
    }

    private void addCategory(MenuCategoryRepository categories, MenuItemRepository items,
                             Restaurant restaurant, String name, Dish... dishes) {
        MenuCategory category = categories.findByRestaurantIdAndNameIgnoreCase(restaurant.getId(), name)
                .orElseGet(() -> {
                    MenuCategory value = new MenuCategory();
                    value.setName(name);
                    value.setRestaurant(restaurant);
                    return categories.save(value);
                });
        for (Dish dish : dishes) {
            if (items.findByCategory_IdAndNameIgnoreCase(category.getId(), dish.name()).isPresent()) {
                continue;
            }
            MenuItem item = new MenuItem();
            item.setName(dish.name());
            item.setPrice(new BigDecimal(dish.price()));
            item.setPreparationTimeMinutes(dish.preparationMinutes());
            item.setCategory(category);
            items.save(item);
        }
    }

    private Role role(RoleRepository roles, String name) {
        return roles.findByName(name).orElseGet(() -> {
            Role value = new Role();
            value.setName(name);
            return roles.save(value);
        });
    }

    private record Dish(String name, String price, int preparationMinutes) { }
}
