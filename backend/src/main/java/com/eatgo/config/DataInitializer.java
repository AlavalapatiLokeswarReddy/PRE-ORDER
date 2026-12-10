package com.eatgo.config;

import com.eatgo.entity.*;
import com.eatgo.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.Set;

@Configuration
@Profile({"dev", "test"})
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(
            RoleRepository roleRepository,
            UserRepository userRepository,
            RestaurantRepository restaurantRepository,
            MenuCategoryRepository categoryRepository,
            MenuItemRepository itemRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // 1. Roles
            Role customerRole = roleRepository.findByName("CUSTOMER").orElseGet(() -> {
                Role r = new Role(); r.setName("CUSTOMER"); return roleRepository.save(r);
            });
            Role restaurantRole = roleRepository.findByName("RESTAURANT").orElseGet(() -> {
                Role r = new Role(); r.setName("RESTAURANT"); return roleRepository.save(r);
            });
            Role chefRole = roleRepository.findByName("CHEF").orElseGet(() -> {
                Role r = new Role(); r.setName("CHEF"); return roleRepository.save(r);
            });
            Role staffRole = roleRepository.findByName("STAFF").orElseGet(() -> {
                Role r = new Role(); r.setName("STAFF"); return roleRepository.save(r);
            });
            roleRepository.findByName("ADMIN").orElseGet(() -> {
                Role r = new Role(); r.setName("ADMIN"); return roleRepository.save(r);
            });

            // 2. Demo Users with Permanent Customer IDs
            User lokesUser = userRepository.findByUsernameIgnoreCase("lokes").orElseGet(() -> {
                User u = new User();
                u.setUsername("Lokes");
                u.setEmail("lokes@eatgo.com");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setRoles(Set.of(customerRole));
                return u;
            });
            lokesUser.setCustomerCode("CUST-1001");
            userRepository.save(lokesUser);

            User raviUser = userRepository.findByUsernameIgnoreCase("ravi").orElseGet(() -> {
                User u = new User();
                u.setUsername("Ravi");
                u.setEmail("ravi@eatgo.com");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setRoles(Set.of(customerRole));
                return u;
            });
            raviUser.setCustomerCode("CUST-1002");
            userRepository.save(raviUser);

            User custUser = userRepository.findByUsernameIgnoreCase("customer").orElseGet(() -> {
                User u = new User();
                u.setUsername("customer");
                u.setEmail("customer@eatgo.com");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setRoles(Set.of(customerRole));
                return u;
            });
            custUser.setCustomerCode("CUST-1003");
            userRepository.save(custUser);

            User chefUser = userRepository.findByUsernameIgnoreCase("chef").orElseGet(() -> {
                User u = new User();
                u.setUsername("chef");
                u.setEmail("chef@eatgo.com");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setRoles(Set.of(staffRole, restaurantRole, chefRole));
                return u;
            });
            chefUser.setRoles(Set.of(staffRole, restaurantRole, chefRole));
            chefUser.setCustomerCode("STAFF-2001");
            userRepository.save(chefUser);

            Role adminRole = roleRepository.findByName("ADMIN").orElseGet(() -> {
                Role r = new Role(); r.setName("ADMIN"); return roleRepository.save(r);
            });
            User adminUser = userRepository.findByUsernameIgnoreCase("admin").orElseGet(() -> {
                User u = new User();
                u.setUsername("admin");
                u.setEmail("admin@eatgo.com");
                u.setPassword(passwordEncoder.encode("password123"));
                u.setRoles(Set.of(adminRole));
                return u;
            });
            adminUser.setRoles(Set.of(adminRole));
            adminUser.setCustomerCode("ADMIN-0001");
            userRepository.save(adminUser);

            // 3. Always ensure the demo restaurant exists, even when another restaurant was
            // already added to a persistent database. This prevents an empty demo menu.
            Restaurant r = restaurantRepository.findByNameIgnoreCase("Reddy Gari Vindu")
                    .orElseGet(() -> {
                        Restaurant restaurant = new Restaurant();
                        restaurant.setName("Reddy Gari Vindu");
                        restaurant.setDescription("Where tradition meets taste. Freshly prepared meals, ready when you arrive.");
                        restaurant.setAddress("Near Maruthi Mega City, near Pulla Reddy Engineering College, Kalluru, Andhra Pradesh");
                        restaurant.setContactPhone("");
                        restaurant.setDefaultPreparationTimeMinutes(30);
                        restaurant.setGracePeriodMinutes(15);
                        return restaurantRepository.save(restaurant);
                    });

            // Seed a missing menu on an existing demo restaurant too, without duplicating
            // categories or menu items on every application restart.
            if (itemRepository.countByCategory_Restaurant_Id(r.getId()) == 0) {

                // Veg Soups
                MenuCategory vegSoups = cat(categoryRepository, r, "Veg Soups");
                item(itemRepository, vegSoups, "Lemon Coriander Soup", new BigDecimal("99"), 10);
                item(itemRepository, vegSoups, "Sweet Corn Soup", new BigDecimal("99"), 10);
                item(itemRepository, vegSoups, "Hot & Sour Soup", new BigDecimal("99"), 10);
                item(itemRepository, vegSoups, "Talumein Soup", new BigDecimal("99"), 10);
                item(itemRepository, vegSoups, "Manchow Soup", new BigDecimal("99"), 10);

                // Chicken Soups
                MenuCategory chickenSoups = cat(categoryRepository, r, "Chicken Soups");
                item(itemRepository, chickenSoups, "Chicken Sweet Corn Soup", new BigDecimal("119"), 12);
                item(itemRepository, chickenSoups, "Chicken Hot & Sour Soup", new BigDecimal("119"), 12);
                item(itemRepository, chickenSoups, "Chicken Talumein Soup", new BigDecimal("119"), 12);
                item(itemRepository, chickenSoups, "Chicken Manchow Soup", new BigDecimal("119"), 12);

                // Veg Starters
                MenuCategory vegStarters = cat(categoryRepository, r, "Veg Starters");
                item(itemRepository, vegStarters, "Gobi", new BigDecimal("149"), 15);
                item(itemRepository, vegStarters, "Veg Manchurian Balls", new BigDecimal("149"), 15);
                item(itemRepository, vegStarters, "Crispy Corn", new BigDecimal("149"), 12);
                item(itemRepository, vegStarters, "Crispy Veg", new BigDecimal("149"), 12);
                item(itemRepository, vegStarters, "Honey Chilli Potato", new BigDecimal("149"), 12);
                item(itemRepository, vegStarters, "Baby Corn", new BigDecimal("169"), 15);
                item(itemRepository, vegStarters, "Crispy Baby Corn", new BigDecimal("169"), 15);
                item(itemRepository, vegStarters, "Mushroom", new BigDecimal("179"), 15);
                item(itemRepository, vegStarters, "Paneer", new BigDecimal("189"), 15);

                // Non-Veg Starters
                MenuCategory nonVegStarters = cat(categoryRepository, r, "Non-Veg Starters");
                item(itemRepository, nonVegStarters, "Dragon Chicken", new BigDecimal("229"), 20);
                item(itemRepository, nonVegStarters, "Devil Chicken", new BigDecimal("229"), 20);
                item(itemRepository, nonVegStarters, "Honey Chilli Chicken", new BigDecimal("229"), 20);
                item(itemRepository, nonVegStarters, "Chicken Lollipop (5 pcs)", new BigDecimal("229"), 20);
                item(itemRepository, nonVegStarters, "Chicken", new BigDecimal("239"), 20);
                item(itemRepository, nonVegStarters, "Fish", new BigDecimal("249"), 20);
                item(itemRepository, nonVegStarters, "Mutton (Chilli/Pepper)", new BigDecimal("299"), 25);
                item(itemRepository, nonVegStarters, "Prawns", new BigDecimal("339"), 25);

                // Rayalaseema Starters
                MenuCategory rayStarters = cat(categoryRepository, r, "Rayalaseema Starters");
                item(itemRepository, rayStarters, "Chicken (Karivepaku/Kothimeera/Gongura Roast/Pepper)", new BigDecimal("299"), 25);
                item(itemRepository, rayStarters, "Fish Apollo", new BigDecimal("329"), 25);
                item(itemRepository, rayStarters, "Mutton (Karivepaku/Kothimeera/Gongura Roast/Pepper)", new BigDecimal("369"), 25);
                item(itemRepository, rayStarters, "Prawns Vepudu", new BigDecimal("399"), 25);

                // Veg Curries
                MenuCategory vegCurries = cat(categoryRepository, r, "Veg Curries");
                item(itemRepository, vegCurries, "Dal Fry", new BigDecimal("129"), 15);
                item(itemRepository, vegCurries, "Dal Tadka", new BigDecimal("139"), 15);
                item(itemRepository, vegCurries, "Mix Veg", new BigDecimal("149"), 20);
                item(itemRepository, vegCurries, "Kadai Veg", new BigDecimal("149"), 20);
                item(itemRepository, vegCurries, "Baby Corn Curry", new BigDecimal("169"), 20);
                item(itemRepository, vegCurries, "Mushroom Curry", new BigDecimal("189"), 20);
                item(itemRepository, vegCurries, "Kadai Mushroom", new BigDecimal("189"), 20);
                item(itemRepository, vegCurries, "Mushroom Do Pyaza", new BigDecimal("189"), 20);
                item(itemRepository, vegCurries, "Paneer Butter Masala", new BigDecimal("199"), 20);
                item(itemRepository, vegCurries, "Palak Paneer", new BigDecimal("199"), 20);
                item(itemRepository, vegCurries, "Kadai Paneer", new BigDecimal("199"), 20);
                item(itemRepository, vegCurries, "Kaju Paneer", new BigDecimal("199"), 20);
                item(itemRepository, vegCurries, "Kaju Curry", new BigDecimal("199"), 20);

                // Non-Veg Curries
                MenuCategory nonVegCurries = cat(categoryRepository, r, "Non-Veg Curries");
                item(itemRepository, nonVegCurries, "Egg Burji", new BigDecimal("129"), 15);
                item(itemRepository, nonVegCurries, "Egg Curry", new BigDecimal("149"), 15);
                item(itemRepository, nonVegCurries, "Egg Masala", new BigDecimal("149"), 15);
                item(itemRepository, nonVegCurries, "Chicken Curry (Bone)", new BigDecimal("219"), 25);
                item(itemRepository, nonVegCurries, "Chicken Masala (Bone)", new BigDecimal("219"), 25);
                item(itemRepository, nonVegCurries, "Butter Chicken", new BigDecimal("239"), 25);
                item(itemRepository, nonVegCurries, "Chicken Maharani", new BigDecimal("239"), 25);
                item(itemRepository, nonVegCurries, "Chicken Kolhapuri", new BigDecimal("239"), 25);
                item(itemRepository, nonVegCurries, "Kadai Chicken", new BigDecimal("249"), 25);
                item(itemRepository, nonVegCurries, "Chicken Afghani", new BigDecimal("249"), 25);
                item(itemRepository, nonVegCurries, "Chicken Rayalaseema", new BigDecimal("249"), 25);
                item(itemRepository, nonVegCurries, "Mutton Curry", new BigDecimal("339"), 30);
                item(itemRepository, nonVegCurries, "Mutton Masala", new BigDecimal("339"), 30);
                item(itemRepository, nonVegCurries, "Mutton Roast", new BigDecimal("339"), 30);
                item(itemRepository, nonVegCurries, "Prawns Curry", new BigDecimal("399"), 30);

                // Pulao Specials
                MenuCategory pulao = cat(categoryRepository, r, "Pulao Specials");
                item(itemRepository, pulao, "Chicken Pulao", new BigDecimal("349"), 30);
                item(itemRepository, pulao, "Mutton Pulao", new BigDecimal("399"), 35);

                // Biryanis
                MenuCategory biryanis = cat(categoryRepository, r, "Biryanis");
                item(itemRepository, biryanis, "Chicken Dum Biryani (Regular)", new BigDecimal("229"), 30);
                item(itemRepository, biryanis, "Chicken Dum Biryani (Family)", new BigDecimal("499"), 35);
                item(itemRepository, biryanis, "Chicken Dum Biryani (Jumbo)", new BigDecimal("749"), 40);
                item(itemRepository, biryanis, "Mutton Dum Biryani (Regular)", new BigDecimal("299"), 35);
                item(itemRepository, biryanis, "Mutton Dum Biryani (Family)", new BigDecimal("599"), 40);
                item(itemRepository, biryanis, "Mutton Dum Biryani (Jumbo)", new BigDecimal("899"), 45);
                item(itemRepository, biryanis, "Prawns Biryani (Regular)", new BigDecimal("299"), 30);
                item(itemRepository, biryanis, "Prawns Biryani (Family)", new BigDecimal("599"), 35);
                item(itemRepository, biryanis, "Prawns Biryani (Jumbo)", new BigDecimal("909"), 40);
                item(itemRepository, biryanis, "Fish Biryani (Regular)", new BigDecimal("249"), 30);
                item(itemRepository, biryanis, "Fish Biryani (Family)", new BigDecimal("529"), 35);
                item(itemRepository, biryanis, "Fish Biryani (Jumbo)", new BigDecimal("779"), 40);
                item(itemRepository, biryanis, "Natu Kodi Biryani (Regular)", new BigDecimal("299"), 35);
                item(itemRepository, biryanis, "Natu Kodi Biryani (Family)", new BigDecimal("599"), 40);
                item(itemRepository, biryanis, "Natu Kodi Biryani (Jumbo)", new BigDecimal("899"), 45);
                item(itemRepository, biryanis, "Egg Biryani", new BigDecimal("179"), 25);
                item(itemRepository, biryanis, "Veg Biryani", new BigDecimal("179"), 25);
                item(itemRepository, biryanis, "Chicken Fry Piece Biryani", new BigDecimal("249"), 30);
                item(itemRepository, biryanis, "Paneer Biryani", new BigDecimal("249"), 30);
                item(itemRepository, biryanis, "Mushroom Biryani", new BigDecimal("249"), 30);
                item(itemRepository, biryanis, "Kaju Biryani", new BigDecimal("259"), 30);
                item(itemRepository, biryanis, "Mutton Fry Piece Biryani", new BigDecimal("339"), 35);

                // Rice Specials
                MenuCategory rice = cat(categoryRepository, r, "Rice Specials");
                item(itemRepository, rice, "Steam Rice", new BigDecimal("69"), 10);
                item(itemRepository, rice, "Curd Rice", new BigDecimal("100"), 10);
                item(itemRepository, rice, "Biryani Rice", new BigDecimal("100"), 10);
                item(itemRepository, rice, "Sambar Rice", new BigDecimal("129"), 15);
                item(itemRepository, rice, "Jeera Rice", new BigDecimal("129"), 15);

                // Breads & Drinks
                MenuCategory breadsAndDrinks = cat(categoryRepository, r, "Breads & Drinks");
                item(itemRepository, breadsAndDrinks, "Pulka (2)", new BigDecimal("40"), 5);
                item(itemRepository, breadsAndDrinks, "Jonna Roti (2)", new BigDecimal("60"), 5);
                item(itemRepository, breadsAndDrinks, "Chapathi (2)", new BigDecimal("60"), 5);
                item(itemRepository, breadsAndDrinks, "Parota (2)", new BigDecimal("60"), 5);
                item(itemRepository, breadsAndDrinks, "Water Bottle", new BigDecimal("20"), 2);
                item(itemRepository, breadsAndDrinks, "Soft Drinks", new BigDecimal("30"), 2);

                MenuCategory vegTandoori = cat(categoryRepository, r, "Veg Tandoori");
                item(itemRepository, vegTandoori, "Paneer Tikka", new BigDecimal("299"), 18);
                item(itemRepository, vegTandoori, "Veg Sheekh Kebab", new BigDecimal("230"), 18);
                item(itemRepository, vegTandoori, "Mushroom Tikka", new BigDecimal("249"), 18);
                item(itemRepository, vegTandoori, "Mushroom Malai Tikka", new BigDecimal("299"), 20);

                MenuCategory nonVegTandoori = cat(categoryRepository, r, "Non-Veg Tandoori");
                String[][] tandoori = {
                        {"Tandoori Chicken Half (2 P)", "249", "25"}, {"Tandoori Chicken Full (4 P)", "499", "35"},
                        {"Tangadi Kebab (3 P)", "299", "25"}, {"Tangadi Kebab (6 P)", "499", "35"},
                        {"Chicken Tikka Boneless Half (5 P)", "299", "20"}, {"Chicken Tikka Boneless Full (10 P)", "549", "30"},
                        {"Chicken Malai Boneless Tikka (5 P)", "299", "20"}, {"Chicken Malai Boneless Tikka (10 P)", "549", "30"},
                        {"Haryali Chicken Boneless Tikka (5 P)", "299", "20"}, {"Haryali Chicken Boneless Tikka (10 P)", "549", "30"},
                        {"Reshmi Boneless Kebab (5 P)", "299", "20"}, {"Reshmi Boneless Kebab (10 P)", "549", "30"},
                        {"Wings Kebab (5 P)", "239", "20"}, {"Wings Kebab (10 P)", "489", "30"},
                        {"Chicken Seekh Kebab Half", "299", "20"}, {"Chicken Seekh Kebab Full", "549", "30"},
                        {"Chicken Achari Boneless Tikka (5 P)", "299", "20"}, {"Chicken Achari Boneless Tikka (10 P)", "549", "30"},
                        {"Lasuni Kebab (5 P)", "220", "20"}, {"Lasuni Kebab (10 P)", "400", "30"},
                        {"Fish Tikka (10 P)", "360", "25"}, {"Fish Achari Tikka (10 P)", "400", "25"},
                        {"Prawns Tikka (15 P)", "450", "25"}, {"Prawns Achari Tikka (15 P)", "500", "25"}
                };
                for (String[] dish : tandoori) item(itemRepository, nonVegTandoori, dish[0], new BigDecimal(dish[1]), Integer.valueOf(dish[2]));

                MenuCategory rotis = cat(categoryRepository, r, "Roti & Naan");
                String[][] breads = {
                        {"Tandoori Roti", "20", "8"}, {"Butter Naan", "39", "8"}, {"Plain Naan", "29", "8"},
                        {"Garlic Naan", "39", "8"}, {"Butter Garlic Naan", "49", "8"}, {"Alu Parota", "79", "12"},
                        {"Masala Parota", "60", "10"}, {"Paneer Parota", "89", "12"}, {"Masala Kulcha", "60", "10"},
                        {"Butter Kulcha", "60", "10"}
                };
                for (String[] dish : breads) item(itemRepository, rotis, dish[0], new BigDecimal(dish[1]), Integer.valueOf(dish[2]));
            }
        };
    }

    private MenuCategory cat(MenuCategoryRepository repo, Restaurant r, String name) {
        return repo.findByRestaurantIdAndNameIgnoreCase(r.getId(), name)
                .orElseGet(() -> {
                    MenuCategory category = new MenuCategory();
                    category.setName(name);
                    category.setRestaurant(r);
                    return repo.save(category);
                });
    }

    private void item(MenuItemRepository repo, MenuCategory cat, String name, BigDecimal price, Integer prepMin) {
        MenuItem i = new MenuItem();
        i.setName(name);
        i.setPrice(price);
        i.setPreparationTimeMinutes(prepMin);
        i.setCategory(cat);
        String lowerCategory = cat.getName().toLowerCase();
        String lowerName = name.toLowerCase();
        boolean nonVeg = lowerCategory.contains("non-veg") || lowerCategory.contains("chicken soups")
                || lowerCategory.contains("rayalaseema") || lowerCategory.contains("pulao")
                || lowerName.matches(".*\\b(chicken|mutton|fish|prawns?|egg|tangadi|wings|lasuni|reshmi|haryali|achari)\\b.*")
                || lowerName.contains("natu kodi");
        String foodType = nonVeg ? "NON_VEG" : "VEG";
        i.setFoodType(foodType);
        i.setImageUrl(photoFor(lowerName, foodType));
        repo.save(i);
    }

    private String photoFor(String name, String foodType) {
        boolean nonVeg = "NON_VEG".equals(foodType);
         if (name.matches(".*\\bwater bottle\\b.*"))
             return "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80";
         if (name.matches(".*\\bcurd rice\\b.*"))
             return "https://shribhojnam.com/assets/images/chef/curd-rice.jpg";
         if (name.matches(".*\\bkaju curry\\b.*"))
             return "https://tailyam.com/cdn/shop/articles/Kaju_Curry.png?v=1745148537";
         if (name.matches(".*\\bcrispy baby corn\\b.*"))
             return "https://cdn.craftmymeals.com/recipes/chilli-baby-corn.webp";
         if (name.matches(".*\\bveg manchurian balls?\\b.*"))
             return "https://www.indianhealthyrecipe.com/wp-content/uploads/2024/01/sEme9gIbJH6e5-UnyX4ZHxFrhdn9Ew01XyF9OICPjGw.webp";
         if (name.matches("^baby corn$"))
             return "https://3.bp.blogspot.com/-MKohNM--c_w/W18tPEYPRjI/AAAAAAAAAOc/v6r7iV-vJF0MU48VcO4lKEuO25N3a6mbACLcBGAs/s1600/IMG_6634.jpeg";
         if (name.matches("^mushroom$"))
             return "https://revisfoodography.com/wp-content/uploads/2017/02/mushroom-65-main-500x500.jpg";
         if (name.matches(".*\\bhoney chilli potato\\b.*"))
             return "https://b.zmtcdn.com/data/pictures/chains/5/21435255/59ab6c4bd2584cf7942a118423137dd3.png";
         if (name.matches("^gobi$"))
             return "https://www.boldsky.com/img/1200x60x675/2021/07/img-20210728-wa0016-1627476057.jpg";
         if (name.matches(".*\\b(soft drinks?|cool drinks?|cold drinks?|coke|cola|soda|sprite|pepsi|fanta)\\b.*"))
             return "https://images.unsplash.com/flagged/photo-1567861248188-7f920f024c8c?auto=format&fit=crop&w=900&q=80";
         if (name.contains("egg") && name.contains("biryani"))
             return "https://upload.wikimedia.org/wikipedia/commons/3/3a/An_Egg_Biryani.jpg";
         if ((name.contains("prawn") || name.contains("prawns")) && name.contains("biryani"))
             return "https://upload.wikimedia.org/wikipedia/commons/3/30/Prawn_Biryani%2C_Hyderabad.jpg";
         if ((name.contains("mutton") || name.contains("lamb")) && name.contains("biryani"))
             return "https://upload.wikimedia.org/wikipedia/commons/e/e8/MUTTON_BIRYANI.jpg";
         if (name.contains("egg"))
             return "https://images.unsplash.com/photo-1764315197254-94385571df22?auto=format&fit=crop&w=900&q=80";
         if (name.contains("prawn"))
             return "https://images.unsplash.com/photo-1569172131007-4954763443d2?auto=format&fit=crop&w=900&q=80";
         if (name.matches(".*\\b(chapathi|chapati)\\b.*"))
             return "https://images.unsplash.com/photo-1600935926387-12d9b03066f0?auto=format&fit=crop&w=900&q=80";
         if (name.contains("mutton") || name.contains("lamb"))
             return "https://images.unsplash.com/photo-1606843046080-45bf7a23c39f?auto=format&fit=crop&w=900&q=80";
         if ((name.contains("chicken") || name.contains("natu kodi")) && (name.contains("curry") || name.contains("masala")))
             return "https://images.unsplash.com/photo-1742599361539-f096753d1100?auto=format&fit=crop&w=900&q=80";
         if (name.contains("paneer") && (name.contains("curry") || name.contains("masala")))
             return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80";
         if (name.contains("dal"))
             return "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
        if (name.contains("soup"))
            return nonVeg
                    ? "https://images.unsplash.com/photo-1576874762348-f74e25831a92?auto=format&fit=crop&w=900&q=80"
                    : "https://images.unsplash.com/photo-1707271914006-627b89038143?auto=format&fit=crop&w=900&q=80";
        if (name.contains("biryani") || name.contains("pulao") || name.contains("fried rice"))
            return nonVeg
                    ? "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80"
                    : "https://images.unsplash.com/photo-1789992252165-28c05878c442?auto=format&fit=crop&w=900&q=80";
        if (name.matches(".*\\b(naan|roti|kulcha|parota|paratha|chapati|pulka)\\b.*"))
            return "https://images.unsplash.com/photo-1655979284091-eea0e93405ee?auto=format&fit=crop&w=900&q=80";
        if (name.contains("fish"))
            return "https://images.unsplash.com/photo-1556814901-18c866c057da?auto=format&fit=crop&w=900&q=80";
        if (!nonVeg && (name.contains("paneer") || name.contains("mushroom") || name.contains("tikka") || name.contains("kebab")))
            return "https://images.unsplash.com/photo-1701579231320-cc2f7acad3cd?auto=format&fit=crop&w=900&q=80";
        if (nonVeg && (name.contains("chicken") || name.contains("kebab") || name.contains("tangadi") || name.contains("wings")))
            return "https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80";
        return nonVeg
                ? "https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80"
                : "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
    }
}
