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
        addCategory(categories, items, restaurant, "Veg Tandoori",
                new Dish("Paneer Tikka", "299", 18), new Dish("Veg Sheekh Kebab", "230", 18),
                new Dish("Mushroom Tikka", "249", 18), new Dish("Mushroom Malai Tikka", "299", 20));
        addCategory(categories, items, restaurant, "Non-Veg Tandoori",
                new Dish("Tandoori Chicken Half (2 P)", "249", 25), new Dish("Tandoori Chicken Full (4 P)", "499", 35),
                new Dish("Tangadi Kebab (3 P)", "299", 25), new Dish("Tangadi Kebab (6 P)", "499", 35),
                new Dish("Chicken Tikka Boneless Half (5 P)", "299", 20), new Dish("Chicken Tikka Boneless Full (10 P)", "549", 30),
                new Dish("Chicken Malai Boneless Tikka (5 P)", "299", 20), new Dish("Chicken Malai Boneless Tikka (10 P)", "549", 30),
                new Dish("Haryali Chicken Boneless Tikka (5 P)", "299", 20), new Dish("Haryali Chicken Boneless Tikka (10 P)", "549", 30),
                new Dish("Reshmi Boneless Kebab (5 P)", "299", 20), new Dish("Reshmi Boneless Kebab (10 P)", "549", 30),
                new Dish("Wings Kebab (5 P)", "239", 20), new Dish("Wings Kebab (10 P)", "489", 30),
                new Dish("Chicken Seekh Kebab Half", "299", 20), new Dish("Chicken Seekh Kebab Full", "549", 30),
                new Dish("Chicken Achari Boneless Tikka (5 P)", "299", 20), new Dish("Chicken Achari Boneless Tikka (10 P)", "549", 30),
                new Dish("Lasuni Kebab (5 P)", "220", 20), new Dish("Lasuni Kebab (10 P)", "400", 30),
                new Dish("Fish Tikka (10 P)", "360", 25), new Dish("Fish Achari Tikka (10 P)", "400", 25),
                new Dish("Prawns Tikka (15 P)", "450", 25), new Dish("Prawns Achari Tikka (15 P)", "500", 25));
        addCategory(categories, items, restaurant, "Roti & Naan",
                new Dish("Tandoori Roti", "20", 8), new Dish("Butter Naan", "39", 8),
                new Dish("Plain Naan", "29", 8), new Dish("Garlic Naan", "39", 8),
                new Dish("Butter Garlic Naan", "49", 8), new Dish("Alu Parota", "79", 12),
                new Dish("Masala Parota", "60", 10), new Dish("Paneer Parota", "89", 12),
                new Dish("Masala Kulcha", "60", 10), new Dish("Butter Kulcha", "60", 10));

        // The development catalog has the restaurant's broader menu. Seed those
        // same dishes in production too, preserving the established catalog prices.
        addCategory(categories, items, restaurant, "Soups",
                new Dish("Hot & Sour Soup", "99", 10), new Dish("Talumein Soup", "99", 10),
                new Dish("Manchow Soup", "99", 10), new Dish("Chicken Sweet Corn Soup", "119", 12),
                new Dish("Chicken Hot & Sour Soup", "119", 12), new Dish("Chicken Talumein Soup", "119", 12));
        addCategory(categories, items, restaurant, "Starters",
                new Dish("Gobi", "149", 15), new Dish("Veg Manchurian Balls", "149", 15),
                new Dish("Crispy Veg", "149", 12), new Dish("Honey Chilli Potato", "149", 12),
                new Dish("Baby Corn", "169", 15), new Dish("Crispy Baby Corn", "169", 15),
                new Dish("Mushroom", "179", 15), new Dish("Paneer", "189", 15),
                new Dish("Dragon Chicken", "229", 20), new Dish("Devil Chicken", "229", 20),
                new Dish("Honey Chilli Chicken", "229", 20), new Dish("Chicken", "239", 20),
                new Dish("Fish", "249", 20), new Dish("Mutton (Chilli/Pepper)", "299", 25),
                new Dish("Prawns", "339", 25));
        addCategory(categories, items, restaurant, "Rayalaseema Starters",
                new Dish("Chicken (Karivepaku/Kothimeera/Gongura Roast/Pepper)", "299", 25),
                new Dish("Fish Apollo", "329", 25),
                new Dish("Mutton (Karivepaku/Kothimeera/Gongura Roast/Pepper)", "369", 25),
                new Dish("Prawns Vepudu", "399", 25));
        addCategory(categories, items, restaurant, "Veg Curries",
                new Dish("Dal Fry", "129", 15), new Dish("Dal Tadka", "139", 15),
                new Dish("Mix Veg", "149", 20), new Dish("Kadai Veg", "149", 20),
                new Dish("Baby Corn Curry", "169", 20), new Dish("Mushroom Curry", "189", 20),
                new Dish("Kadai Mushroom", "189", 20), new Dish("Mushroom Do Pyaza", "189", 20),
                new Dish("Paneer Butter Masala", "199", 20), new Dish("Palak Paneer", "199", 20),
                new Dish("Kadai Paneer", "199", 20), new Dish("Kaju Paneer", "199", 20),
                new Dish("Kaju Curry", "199", 20));
        addCategory(categories, items, restaurant, "Non-Veg Curries",
                new Dish("Egg Burji", "129", 15), new Dish("Egg Curry", "149", 15),
                new Dish("Egg Masala", "149", 15), new Dish("Chicken Curry (Bone)", "219", 25),
                new Dish("Chicken Masala (Bone)", "219", 25), new Dish("Butter Chicken", "239", 25),
                new Dish("Chicken Maharani", "239", 25), new Dish("Chicken Kolhapuri", "239", 25),
                new Dish("Kadai Chicken", "249", 25), new Dish("Chicken Afghani", "249", 25),
                new Dish("Chicken Rayalaseema", "249", 25), new Dish("Mutton Curry", "339", 30),
                new Dish("Mutton Masala", "339", 30), new Dish("Mutton Roast", "339", 30),
                new Dish("Prawns Curry", "399", 30));
        addCategory(categories, items, restaurant, "Pulao Specials",
                new Dish("Chicken Pulao", "349", 30), new Dish("Mutton Pulao", "399", 35));
        addCategory(categories, items, restaurant, "Biryanis",
                new Dish("Chicken Dum Biryani (Family)", "499", 35),
                new Dish("Chicken Dum Biryani (Jumbo)", "749", 40),
                new Dish("Mutton Dum Biryani (Family)", "599", 40),
                new Dish("Mutton Dum Biryani (Jumbo)", "899", 45),
                new Dish("Prawns Biryani (Regular)", "299", 30),
                new Dish("Prawns Biryani (Family)", "599", 35),
                new Dish("Prawns Biryani (Jumbo)", "909", 40),
                new Dish("Fish Biryani (Regular)", "249", 30),
                new Dish("Fish Biryani (Family)", "529", 35),
                new Dish("Fish Biryani (Jumbo)", "779", 40),
                new Dish("Natu Kodi Biryani (Regular)", "299", 35),
                new Dish("Natu Kodi Biryani (Family)", "599", 40),
                new Dish("Natu Kodi Biryani (Jumbo)", "899", 45),
                new Dish("Egg Biryani", "179", 25),
                new Dish("Chicken Fry Piece Biryani", "249", 30),
                new Dish("Paneer Biryani", "249", 30), new Dish("Mushroom Biryani", "249", 30),
                new Dish("Kaju Biryani", "259", 30), new Dish("Mutton Fry Piece Biryani", "339", 35));
        addCategory(categories, items, restaurant, "Rice Specials",
                new Dish("Steam Rice", "69", 10), new Dish("Curd Rice", "100", 10),
                new Dish("Biryani Rice", "100", 10), new Dish("Sambar Rice", "129", 15),
                new Dish("Jeera Rice", "129", 15));
        addCategory(categories, items, restaurant, "Breads & Drinks",
                new Dish("Pulka (2)", "40", 5), new Dish("Jonna Roti (2)", "60", 5),
                new Dish("Chapathi (2)", "60", 5), new Dish("Parota (2)", "60", 5),
                new Dish("Water Bottle", "20", 2), new Dish("Coke", "30", 2));

        // Backfill the new food labels and dish photography for menu rows created
        // by earlier deployments. This runs safely on each bootstrap.
        for (MenuItem item : items.findAll()) {
            if (item.getFoodType() == null || item.getFoodType().isBlank()) {
                item.setFoodType(foodType("", item.getName()));
            }
            if (item.getImageUrl() == null || item.getImageUrl().isBlank() || wasPreviousAutoPhoto(item.getImageUrl())) {
                item.setImageUrl(photoFor(item.getName(), item.getFoodType()));
            }
            items.save(item);
        }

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
            MenuItem item = items.findByCategory_IdAndNameIgnoreCase(category.getId(), dish.name()).orElseGet(MenuItem::new);
            item.setName(dish.name());
            item.setPrice(new BigDecimal(dish.price()));
            item.setPreparationTimeMinutes(dish.preparationMinutes());
            item.setCategory(category);
            String type = foodType(name, dish.name());
            item.setFoodType(type);
            // Reapply our catalog image so old seeded vegetarian dishes lose the
            // previous meat-biryani/kebab fallback. Custom admin URLs remain untouched
            // by the migration loop above unless they match an old built-in URL.
            item.setImageUrl(photoFor(dish.name(), type));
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

    private String foodType(String category, String dish) {
        String c = category.toLowerCase();
        String n = dish.toLowerCase();
        if (c.contains("non-veg") || c.contains("chicken") || c.contains("meat") || c.contains("tandoori") && !c.contains("veg tandoori")) return "NON_VEG";
        if (n.matches(".*\\b(chicken|mutton|fish|prawns?|egg|tangadi|wings|lasuni|reshmi|haryali|achari)\\b.*")
                || n.contains("natu kodi")) return "NON_VEG";
        return "VEG";
    }

    private String photoFor(String dish, String foodType) {
        String n = dish.toLowerCase();
        boolean nonVeg = "NON_VEG".equals(foodType);
        if (n.matches(".*\\bwater bottle\\b.*"))
            return "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80";
        if (n.matches(".*\\bcurd rice\\b.*"))
            return "https://shribhojnam.com/assets/images/chef/curd-rice.jpg";
        if (n.matches(".*\\bkaju curry\\b.*"))
            return "https://tailyam.com/cdn/shop/articles/Kaju_Curry.png?v=1745148537";
        if (n.matches(".*\\bcrispy baby corn\\b.*"))
            return "https://cdn.craftmymeals.com/recipes/chilli-baby-corn.webp";
        if (n.matches(".*\\bveg manchurian balls?\\b.*"))
            return "https://www.indianhealthyrecipe.com/wp-content/uploads/2024/01/sEme9gIbJH6e5-UnyX4ZHxFrhdn9Ew01XyF9OICPjGw.webp";
        if (n.matches("^baby corn$"))
            return "https://3.bp.blogspot.com/-MKohNM--c_w/W18tPEYPRjI/AAAAAAAAAOc/v6r7iV-vJF0MU48VcO4lKEuO25N3a6mbACLcBGAs/s1600/IMG_6634.jpeg";
        if (n.matches("^mushroom$"))
            return "https://revisfoodography.com/wp-content/uploads/2017/02/mushroom-65-main-500x500.jpg";
        if (n.matches(".*\\bhoney chilli potato\\b.*"))
            return "https://b.zmtcdn.com/data/pictures/chains/5/21435255/59ab6c4bd2584cf7942a118423137dd3.png";
        if (n.matches("^gobi$"))
            return "https://www.boldsky.com/img/1200x60x675/2021/07/img-20210728-wa0016-1627476057.jpg";
        if (n.matches(".*\\b(soft drinks?|cool drinks?|cold drinks?|coke|cola|soda|sprite|pepsi|fanta)\\b.*"))
            return "https://images.unsplash.com/flagged/photo-1567861248188-7f920f024c8c?auto=format&fit=crop&w=900&q=80";
        if (n.contains("egg") && n.contains("biryani"))
            return "https://upload.wikimedia.org/wikipedia/commons/3/3a/An_Egg_Biryani.jpg";
        if ((n.contains("prawn") || n.contains("prawns")) && n.contains("biryani"))
            return "https://upload.wikimedia.org/wikipedia/commons/3/30/Prawn_Biryani%2C_Hyderabad.jpg";
        if ((n.contains("mutton") || n.contains("lamb")) && n.contains("biryani"))
            return "https://upload.wikimedia.org/wikipedia/commons/e/e8/MUTTON_BIRYANI.jpg";
        if (n.contains("egg"))
            return "https://images.unsplash.com/photo-1764315197254-94385571df22?auto=format&fit=crop&w=900&q=80";
        if (n.contains("prawn"))
            return "https://images.unsplash.com/photo-1569172131007-4954763443d2?auto=format&fit=crop&w=900&q=80";
        if (n.matches(".*\\b(chapathi|chapati)\\b.*"))
            return "https://images.unsplash.com/photo-1600935926387-12d9b03066f0?auto=format&fit=crop&w=900&q=80";
        if (n.contains("mutton") || n.contains("lamb"))
            return "https://images.unsplash.com/photo-1606843046080-45bf7a23c39f?auto=format&fit=crop&w=900&q=80";
        if ((n.contains("chicken") || n.contains("natu kodi")) && (n.contains("curry") || n.contains("masala")))
            return "https://images.unsplash.com/photo-1742599361539-f096753d1100?auto=format&fit=crop&w=900&q=80";
        if (n.contains("paneer") && (n.contains("curry") || n.contains("masala")))
            return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80";
        if (n.contains("dal"))
            return "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
        if (n.contains("soup"))
            return nonVeg
                    ? "https://images.unsplash.com/photo-1576874762348-f74e25831a92?auto=format&fit=crop&w=900&q=80"
                    : "https://images.unsplash.com/photo-1707271914006-627b89038143?auto=format&fit=crop&w=900&q=80";
        if (n.contains("biryani") || n.contains("pulao") || n.contains("fried rice"))
            return nonVeg
                    ? "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80"
                    : "https://images.unsplash.com/photo-1789992252165-28c05878c442?auto=format&fit=crop&w=900&q=80";
        if (n.matches(".*\\b(naan|roti|kulcha|parota|paratha|chapati|pulka)\\b.*"))
            return "https://images.unsplash.com/photo-1655979284091-eea0e93405ee?auto=format&fit=crop&w=900&q=80";
        if (n.contains("fish"))
            return "https://images.unsplash.com/photo-1556814901-18c866c057da?auto=format&fit=crop&w=900&q=80";
        if (!nonVeg && (n.contains("paneer") || n.contains("mushroom") || n.contains("tikka") || n.contains("kebab")))
            return "https://images.unsplash.com/photo-1701579231320-cc2f7acad3cd?auto=format&fit=crop&w=900&q=80";
        if (nonVeg && (n.contains("chicken") || n.contains("kebab") || n.contains("tangadi") || n.contains("wings")))
            return "https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80";
        return nonVeg
                ? "https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80"
                : "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
    }

    private boolean wasPreviousAutoPhoto(String url) {
        return url.contains("photo-1631515243349-e0cb75fb8d3a")
                || url.contains("photo-1567861248188-7f920f024c8c")
                || url.contains("photo-1569172131007-4954763443d2")
                || url.contains("photo-1576874762348-f74e25831a92")
                || url.contains("photo-1600935926387-12d9b03066f0")
                || url.contains("photo-1606843046080-45bf7a23c39f")
                || url.contains("photo-1655979284091-eea0e93405ee")
                || url.contains("photo-1657186618738-9dfbcee196b7")
                || url.contains("photo-1697155406147-7d640cbba0e7")
                || url.contains("photo-1742599361539-f096753d1100")
                || url.contains("photo-1631452180519-c014fe946bc7")
                || url.contains("photo-1701579231320-cc2f7acad3cd")
                || url.contains("photo-1701579231378-3726490a407b")
                || url.contains("photo-1705359573325-f2006d5e459f")
                || url.contains("photo-1707271914006-627b89038143")
                || url.contains("photo-1764315197254-94385571df22")
                || url.contains("An_Egg_Biryani")
                || url.contains("Prawn_Biryani")
                || url.contains("MUTTON_BIRYANI");
    }
}
