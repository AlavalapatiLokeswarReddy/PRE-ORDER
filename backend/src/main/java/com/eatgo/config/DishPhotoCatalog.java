package com.eatgo.config;

/** One curated set of menu photo mappings shared by the development and production seeders. */
final class DishPhotoCatalog {
    private DishPhotoCatalog() {}

    static String photoFor(String dish, String foodType) {
        String n = dish.toLowerCase();
        boolean nonVeg = "NON_VEG".equals(foodType);

        // Exact dish and ingredient matches must run before broad family rules.
        if (n.contains("jonna roti")) return "https://s1.dmcdn.net/v/OipKH1epFqW7Xml5a/x720";
        if (n.contains("paneer parota") || n.contains("paneer paratha")) return "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/paneer_parota.jpg";
        if (n.contains("alu parota") || n.contains("aloo paratha")) return "https://images.deliveryhero.io/image/talabat/MenuItems/Aloo_Paratha639046845015816922.jpg";
        if (n.contains("parota") || n.contains("paratha")) return "https://i0.wp.com/www.chitrasfoodbook.com/wp-content/uploads/2015/02/kerala-parotta.jpg?ssl=1&w=1200";
        if (n.contains("butter garlic naan")) return "https://cdn.tasteatlas.com/images/dishes/bb78aadeae4e4a1c87b3843d8120aa9a.jpg?mw=1300";
        if (n.contains("garlic naan")) return "https://cdn.shopify.com/s/files/1/0274/1944/3269/files/Garlic_Naan.jpg?v=1710543086";
        if (n.contains("butter kulcha")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2024/7/26/b76bcfef-0a66-4e40-b0bd-d279267cc43a_0b12f688-955f-474b-a5d0-6f8a1b47b112.jpeg";
        if (n.contains("masala kulcha")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/a216a3b5569f5cc1f70aa52527fc670a";
        if (n.contains("butter naan")) return "https://jaiindiankitchen.com/media/products/butter-naan-jai-indian-kitchen.jpeg";

        if (n.contains("butter chicken")) return "https://www.punjabijunctionva.com/images/menu/butter-chicken.png";
        if (n.contains("chicken kolhapuri")) return "https://images.slurrp.com/prodslurrp360/lqerqeyrp9.webp";
        if (n.contains("kadai chicken")) return "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/recipe_pics_v2/medium/kadhai_chicken.jpg";
        if (n.contains("chicken afghani")) return "https://image.cdn.shpy.in/474920/chickenafgani-1771753254879.png?format=webp&width=600";
        if (n.contains("chicken maharani")) return "https://sukhmanifoods.com/cdn/shop/files/ChickenMaharani_600x.jpg?v=1731524419";
        if (n.contains("chicken rayalaseema")) return "https://us2guntur.com/images/10077img/RayalaseemaChickenCurry_B_010321.jpg";
        if (n.contains("prawns curry")) return "https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/296b165ff358efd26f866cff64c14f1d";
        if (n.contains("mutton masala")) return "https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/4d593a07f302e0aefc88a06fc67f5cd1";
        if (n.contains("mutton pulao")) return "https://img-global.cpcdn.com/recipes/a440986a199ccba2/680x781cq80/mutton-pulao-recipe-main-photo.jpg";
        if (n.contains("egg curry")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_400/ruvtejecbffjve1ghkja";
        if (n.contains("egg burji") || n.contains("egg bhurji")) return "https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Ch_960%2Cw_960/InstamartAssets/egg_bhurji.webp";

        if (n.contains("kaju biryani")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2024/6/28/9b29ea42-0612-429e-a090-d1800040e500_d3f105ea-e51e-49f1-98ef-b6008f7959b1.jpeg";
        if (n.contains("mushroom biryani") || n.contains("mushroom biriyani")) return "https://antera.com.au/assets/images/dishes/mushroom_biryani.jpg";
        if (n.contains("natu kodi") && (n.contains("biryani") || n.contains("pulao"))) return "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Natu_kodi_biryani.jpg/960px-Natu_kodi_biryani.jpg";
        if (n.contains("fish") && n.contains("biryani")) return "https://recipes.timesofindia.com/thumb/53553726.cms?height=900&width=1200";
        if (n.contains("mutton") && n.contains("biryani")) return "https://upload.wikimedia.org/wikipedia/commons/e/e8/MUTTON_BIRYANI.jpg";
        if (n.contains("chicken fry piece biryani")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2025/5/25/d82ca88c-3b63-4397-82f2-2b3be054d68d_cb919127-5a2a-4fe5-abf7-53c3287ea6c8.jpg";

        if (n.contains("mushroom malai tikka")) return "https://www.foodline.sg/PageImage/Caterer/British-Indian-Curry-Hut/84140_large.webp";
        if (n.contains("mushroom tikka")) return "https://images.slurrp.com/prodrich_article/qd4t4lpa2zj.webp?height=675&impolicy=slurrp-20210601&width=1200";
        if (n.contains("chicken sweet corn soup")) return "https://www.sigdirestaurant.com/images/menu/chinese/Chicken-Sweet-Corn-Soup.jpg";
        if (n.contains("sweet corn soup")) return "https://image.cdn.shpy.in/301880/Sweet-Corn-soup-1739307175066.jpeg?format=webp";
        if (n.contains("wings kebab")) return "https://komesetyeri.com.tr/media/k2/items/cache/7e58113966c67085953dd45e2ed189c9_XL.jpg";
        if (n.contains("reshmi boneless kebab")) return "https://image.cdn.shpy.in/301880/1693999971166_CRK.jpeg?format=webp&width=600";
        if (n.contains("chicken seekh kebab")) return "https://spicecravings.com/wp-content/uploads/2021/03/Chicken-Seekh-Kebab-3.jpg";
        if (n.contains("fish tikka")) return "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/fish_tikka.jpg";
        if (n.contains("prawns tikka")) return "https://irepo.primecp.com/2022/06/527986/1654660490_101774_Large400_ID-4800748.jpg?v=4800748";
        if (n.contains("fish apollo")) return "https://ammideccankitchen.wordpress.com/wp-content/uploads/2020/08/20200723_211403-e1598535439439.jpg?w=1024";
        if (n.contains("dragon chicken")) return "https://i.pinimg.com/originals/b1/2b/20/b12b2098d00cbaff6d5f7c022b133f5d.jpg";
        if (n.contains("honey chilli chicken")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Ce_grayscale%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2025/4/8/39255cf6-420c-4de1-b4f8-c64ccb4f37a9_eb12b480-5c8f-4d10-987e-83371f122c9e.jpg";
        if (n.equals("prawns")) return "https://fforflavour.com/wp-content/uploads/2020/01/Prawn-65-1-e1582525729695.jpg";
        if (n.contains("veg sheekh kebab")) return "https://www.sigdirestaurant.com/images/menu/mughlai/Veg-Seekh-Kebab.jpg";
        if (n.contains("tangadi kebab")) return "https://www.tasteatlas.com/images/dishes/0dbe9295a494436e8bdc0b94d9697de1.jpg";
        if (n.contains("tandoori chicken")) return "https://bluelagoon.co.in/assets/images/tandoori-chicken.png";
        if (n.contains("lasuni kebab")) return "https://kebabistaan.in/wp-content/uploads/2019/08/Murgh-lasooni-kebab.jpg";
        if (n.contains("achari boneless tikka")) return "https://charminardaaruwala.co.uk/achari_chicken_tikka_v3.png";
        if (n.contains("boneless tikka") || n.contains("chicken tikka")) return "https://1.bp.blogspot.com/-8yz5R7Xc1G0/XnA4aeUVuMI/AAAAAAAAEr8/S1f2ucx2RCUGCWoFwWnw_6dRrgOsF_jlACLcBGAsYHQ/s1600/IMG_20200304_223827%2B-%2BEdited.jpg";

        if (n.contains("sweet corn soup")) return "https://www.indianhealthyrecipes.com/wp-content/uploads/2022/03/sweet-corn-soup-recipe.jpg";
        if (n.contains("lemon coriander soup")) return "https://cdn.tarladalal.com/media/Lemon-and-Coriander-Soup-1.webp";
        if (n.contains("manchow soup")) return "https://storage.googleapis.com/pluckk/uploads/12501-manchow-soup-recipe.jpg";
        if (n.contains("crispy corn") && !n.contains("baby corn")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_240%2Ch_240/FOOD_CATALOG/IMAGES/CMS/2026/2/10/d0a33140-887b-4284-aee9-fb5bac24cfa4_50a95874-332e-4c01-9596-de0278831ee0.jpeg";
        if (n.contains("crispy veg")) return "https://i.pinimg.com/originals/22/7c/e0/227ce0be22edc96f1d16c2a23ce9b2cc.jpg";
        if (n.contains("chicken lollipop")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2024/4/16/6a7389e0-3c07-4cc8-8184-69448ca0e4d1_c6d8cd77-0e26-4b11-8663-2a38da47d5f3.jpg";

        if (n.contains("kadai veg")) return "https://i0.wp.com/curryandvanilla.com/wp-content/uploads/2019/03/Mixed-Vegatable-kadai-1b.jpg?resize=581%2C436&ssl=1";
        if (n.contains("kadai mushroom")) return "https://orders.popskitchen.in/storage/2024/09/image-247.png";
        if (n.contains("baby corn curry")) return "https://rumkisgoldenspoon.com/wp-content/uploads/2021/03/Baby-corn-curry-recipe.jpg";
        if (n.contains("mushroom curry")) return "https://image.cdn.shpy.in/360704/mushroommasala-1745308531288.jpeg?format=webp";
        if (n.contains("dal tadka")) return "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2025/5/30/d2bd0ec7-10a5-4c2e-b31a-42ca9a511cb4_36db456f-e93d-45fc-afd8-2d69dadef6be.jpg";
        if (n.contains("dal fry")) return "https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/frdsfjliwarlyuclbxnk";
        if (n.contains("sambar rice")) return "https://cdn.tarladalal.com/media/sambar%20rice_LkLC91i.webp";
        if (n.contains("jeera rice")) return "https://cdn.shopify.com/s/files/1/0660/8955/0051/files/jeera_9_47e65c5e-20a6-464b-beb5-2497948c9b99_1024x1024.jpg?v=1722686490";
        if (n.contains("steam rice") || n.contains("steamed rice")) return "https://images.eatthismuch.com/img/45207_tabitharwheeler_50bb20bd-abb6-4373-90d6-dece7b636b16.jpg";

        if (n.contains("water bottle")) return "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80";
        if (n.contains("curd rice")) return "https://shribhojnam.com/assets/images/chef/curd-rice.jpg";
        if (n.contains("kaju curry")) return "https://tailyam.com/cdn/shop/articles/Kaju_Curry.png?v=1745148537";
        if (n.contains("crispy baby corn")) return "https://cdn.craftmymeals.com/recipes/chilli-baby-corn.webp";
        if (n.contains("veg manchurian balls")) return "https://www.indianhealthyrecipe.com/wp-content/uploads/2024/01/sEme9gIbJH6e5-UnyX4ZHxFrhdn9Ew01XyF9OICPjGw.webp";
        if (n.equals("baby corn")) return "https://3.bp.blogspot.com/-MKohNM--c_w/W18tPEYPRjI/AAAAAAAAAOc/v6r7iV-vJF0MU48VcO4lKEuO25N3a6mbACLcBGAs/s1600/IMG_6634.jpeg";
        if (n.equals("mushroom")) return "https://revisfoodography.com/wp-content/uploads/2017/02/mushroom-65-main-500x500.jpg";
        if (n.contains("honey chilli potato")) return "https://b.zmtcdn.com/data/pictures/chains/5/21435255/59ab6c4bd2584cf7942a118423137dd3.png";
        if (n.equals("gobi")) return "https://www.boldsky.com/img/1200x60x675/2021/07/img-20210728-wa0016-1627476057.jpg";
        if (n.matches(".*(soft drinks?|cool drinks?|cold drinks?|coke|cola|soda|sprite|pepsi|fanta).*")) return "https://images.unsplash.com/flagged/photo-1567861248188-7f920f024c8c?auto=format&fit=crop&w=900&q=80";
        if (n.contains("egg") && n.contains("biryani")) return "https://upload.wikimedia.org/wikipedia/commons/3/3a/An_Egg_Biryani.jpg";
        if (n.contains("prawn") && n.contains("biryani")) return "https://upload.wikimedia.org/wikipedia/commons/3/30/Prawn_Biryani%2C_Hyderabad.jpg";
        if (n.contains("prawn")) return "https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/296b165ff358efd26f866cff64c14f1d";
        if (n.contains("egg")) return "https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Ch_960%2Cw_960/InstamartAssets/egg_bhurji.webp";
        if (n.contains("mutton") && !n.contains("biryani")) return "https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/4d593a07f302e0aefc88a06fc67f5cd1";
        if (n.contains("chicken") && (n.contains("curry") || n.contains("masala"))) return "https://images.unsplash.com/photo-1742599361539-f096753d1100?auto=format&fit=crop&w=900&q=80";
        if (n.contains("paneer") && (n.contains("curry") || n.contains("masala"))) return "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80";
        if (n.contains("dal")) return "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
        if (n.contains("soup")) return nonVeg ? "https://images.unsplash.com/photo-1576874762348-f74e25831a92?auto=format&fit=crop&w=900&q=80" : "https://images.unsplash.com/photo-1707271914006-627b89038143?auto=format&fit=crop&w=900&q=80";
        if (n.contains("biryani") || n.contains("pulao")) return nonVeg ? "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80" : "https://images.unsplash.com/photo-1789992252165-28c05878c442?auto=format&fit=crop&w=900&q=80";
        if (n.matches(".*(naan|roti|kulcha|parota|paratha|chapati|pulka).*")) return "https://images.unsplash.com/photo-1655979284091-eea0e93405ee?auto=format&fit=crop&w=900&q=80";
        if (n.contains("fish")) return "https://images.unsplash.com/photo-1556814901-18c866c057da?auto=format&fit=crop&w=900&q=80";
        if (!nonVeg && (n.contains("paneer") || n.contains("mushroom") || n.contains("tikka") || n.contains("kebab"))) return "https://images.unsplash.com/photo-1701579231320-cc2f7acad3cd?auto=format&fit=crop&w=900&q=80";
        return nonVeg ? "https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80" : "https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80";
    }

    static boolean isAutoPhoto(String url) {
        return url != null && (url.contains("unsplash.com/") || url.contains("media-assets.swiggy.com/")
                || url.contains("wikimedia.org/") || url.contains("dmcdn.net/") || url.contains("images.slurrp.com/")
                || url.contains("sigdirestaurant.com/") || url.contains("tasteatlas.com/") || url.contains("tarladalal.com/")
                || url.contains("pluckk.com/") || url.contains("indianhealthyrecipes.com/") || url.contains("indianhealthyrecipe.com/")
                || url.contains("snapcalorie-webflow-website.s3") || url.contains("punjabijunctionva.com/")
                || url.contains("cdn.shpy.in/") || url.contains("swiggy.com/") || url.contains("cpcdn.com/")
                || url.contains("antera.com.au/") || url.contains("deliveryhero.io/") || url.contains("chitrasfoodbook.com/")
                || url.contains("hall12canteen.in/") || url.contains("popskitchen.in/") || url.contains("rumkisgoldenspoon.com/")
                || url.contains("sukhmanifoods.com/") || url.contains("us2guntur.com/") || url.contains("foodline.sg/")
                || url.contains("kebabistaan.in/") || url.contains("snapcalorie-webflow-website.s3")
                || url.contains("prabhatkhabar.com/") || url.contains("commons.wikimedia.org/"));
    }
}
