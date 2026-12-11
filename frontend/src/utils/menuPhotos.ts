export type MenuFoodType = 'VEG' | 'NON_VEG';

export const resolveFoodType = (name: string, declaredType?: string | null): MenuFoodType => {
  if (declaredType === 'VEG' || declaredType === 'NON_VEG') return declaredType;
  return /chicken|mutton|fish|prawns?|\begg\b|tangadi|wings|lasuni|reshmi|haryali|achari|natu kodi/i.test(name)
    ? 'NON_VEG'
    : 'VEG';
};

const curatedPhotoRules: Array<[RegExp, string]> = [
  [/jonna roti/i, 'https://s1.dmcdn.net/v/OipKH1epFqW7Xml5a/x720'],
  [/paneer parota|paneer paratha/i, 'https://www.prabhatkhabar.com/_next/image?q=75&url=https%3A%2F%2Fwpmedia.prabhatkhabar.com%2Fuploads%2F2025%2F11%2Fpaneer-pyaz-paratha-image.jpg&w=3840'],
  [/alu parota|aloo paratha/i, 'https://images.deliveryhero.io/image/talabat/MenuItems/Aloo_Paratha639046845015816922.jpg'],
  [/\b(parota|paratha)\b/i, 'https://i0.wp.com/www.chitrasfoodbook.com/wp-content/uploads/2015/02/kerala-parotta.jpg?ssl=1&w=1200'],
  [/masala kulcha/i, 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/a216a3b5569f5cc1f70aa52527fc670a'],
  [/butter chicken/i, 'https://www.punjabijunctionva.com/images/menu/butter-chicken.png'],
  [/kadai chicken/i, 'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/recipe_pics_v2/medium/kadhai_chicken.jpg'],
  [/chicken afghani/i, 'https://image.cdn.shpy.in/474920/chickenafgani-1771753254879.png?format=webp&width=600'],
  [/chicken maharani/i, 'https://sukhmanifoods.com/cdn/shop/files/ChickenMaharani_600x.jpg?v=1731524419'],
  [/chicken rayalaseema/i, 'https://us2guntur.com/images/10077img/RayalaseemaChickenCurry_B_010321.jpg'],
  [/prawns? curry/i, 'https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/296b165ff358efd26f866cff64c14f1d'],
  [/mutton masala/i, 'https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/4d593a07f302e0aefc88a06fc67f5cd1'],
  [/mutton pulao/i, 'https://img-global.cpcdn.com/recipes/a440986a199ccba2/680x781cq80/mutton-pulao-recipe-main-photo.jpg'],
  [/egg burji|egg bhurji/i, 'https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Ch_960%2Cw_960/InstamartAssets/egg_bhurji.webp'],
  [/kaju biryani/i, 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2024/6/28/9b29ea42-0612-429e-a090-d1800040e500_d3f105ea-e51e-49f1-98ef-b6008f7959b1.jpeg'],
  [/mushroom biryani|mushroom biriyani/i, 'https://antera.com.au/assets/images/dishes/mushroom_biryani.jpg'],
  [/natu kodi.*(biryani|pulao)/i, 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80'],
  [/fish.*biryani/i, 'https://recipes.timesofindia.com/thumb/53553726.cms?height=900&width=1200'],
  [/mutton.*biryani/i, 'https://upload.wikimedia.org/wikipedia/commons/e/e8/MUTTON_BIRYANI.jpg'],
  [/chicken fry piece biryani/i, 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80'],
  [/mushroom malai tikka/i, 'https://www.foodline.sg/PageImage/Caterer/British-Indian-Curry-Hut/84140_large.webp'],
  [/mushroom tikka/i, 'https://images.slurrp.com/prodrich_article/qd4t4lpa2zj.webp?height=675&impolicy=slurrp-20210601&width=1200'],
  [/veg sheekh kebab/i, 'https://www.sigdirestaurant.com/images/menu/mughlai/Veg-Seekh-Kebab.jpg'],
  [/tangadi kebab/i, 'https://www.tasteatlas.com/images/dishes/0dbe9295a494436e8bdc0b94d9697de1.jpg'],
  [/lasuni kebab/i, 'https://kebabistaan.in/wp-content/uploads/2019/08/Murgh-lasooni-kebab.jpg'],
  [/tandoori chicken/i, 'https://bluelagoon.co.in/assets/images/tandoori-chicken.png'],
  [/achari boneless tikka/i, 'https://charminardaaruwala.co.uk/achari_chicken_tikka_v3.png'],
  [/boneless tikka|chicken tikka/i, 'https://1.bp.blogspot.com/-8yz5R7Xc1G0/XnA4aeUVuMI/AAAAAAAAEr8/S1f2ucx2RCUGCWoFwWnw_6dRrgOsF_jlACLcBGAsYHQ/s1600/IMG_20200304_223827%2B-%2BEdited.jpg'],
  [/sweet corn soup/i, 'https://www.indianhealthyrecipes.com/wp-content/uploads/2022/03/sweet-corn-soup-recipe.jpg'],
  [/lemon cor{1,2}iander soup/i, 'https://cdn.tarladalal.com/media/Lemon-and-Coriander-Soup-1.webp'],
  [/manchow soup/i, 'https://storage.googleapis.com/pluckk/uploads/12501-manchow-soup-recipe.jpg'],
  [/^crispy corn$/i, 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_240%2Ch_240/FOOD_CATALOG/IMAGES/CMS/2026/2/10/d0a33140-887b-4284-aee9-fb5bac24cfa4_50a95874-332e-4c01-9596-de0278831ee0.jpeg'],
  [/crispy veg/i, 'https://i.pinimg.com/originals/22/7c/e0/227ce0be22edc96f1d16c2a23ce9b2cc.jpg'],
  [/chicken lollipop/i, 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2024/4/16/6a7389e0-3c07-4cc8-8184-69448ca0e4d1_c6d8cd77-0e26-4b11-8663-2a38da47d5f3.jpg'],
  [/kadai veg/i, 'https://i0.wp.com/curryandvanilla.com/wp-content/uploads/2019/03/Mixed-Vegatable-kadai-1b.jpg?resize=581%2C436&ssl=1'],
  [/kadai mushroom/i, 'https://orders.popskitchen.in/storage/2024/09/image-247.png'],
  [/baby corn curry/i, 'https://rumkisgoldenspoon.com/wp-content/uploads/2021/03/Baby-corn-curry-recipe.jpg'],
  [/mushroom curry/i, 'https://image.cdn.shpy.in/360704/mushroommasala-1745308531288.jpeg?format=webp'],
  [/dal tadka/i, 'https://www.hall12canteen.in/images/dal-tadka.jpg'],
  [/dal fry/i, 'https://media-assets.swiggy.com/swiggy/image/upload/f_auto%2Cq_auto%2Cfl_lossy/frdsfjliwarlyuclbxnk'],
  [/sambar rice/i, 'https://cdn.tarladalal.com/media/sambar%20rice_LkLC91i.webp'],
  [/jeera rice/i, 'https://cdn.shopify.com/s/files/1/0660/8955/0051/files/jeera_9_47e65c5e-20a6-464b-beb5-2497948c9b99_1024x1024.jpg?v=1722686490'],
  [/steam(ed)? rice/i, 'https://images.eatthismuch.com/img/45207_tabitharwheeler_50bb20bd-abb6-4373-90d6-dece7b636b16.jpg'],
];

/** Stock serving-suggestion images selected by dish family and veg status. */
export const dishPhotoFor = (dishName: string, declaredType?: string | null): string => {
  const name = dishName.toLowerCase();
  const nonVeg = resolveFoodType(dishName, declaredType) === 'NON_VEG';
  const curated = curatedPhotoRules.find(([pattern]) => pattern.test(name));
  if (curated) return curated[1];

  // Match the primary ingredient before broad dish families such as biryani.
  if (/\bwater bottle\b/.test(name)) {
    return 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=900&q=80';
  }
  if (/\bcurd rice\b/.test(name)) {
    return 'https://shribhojnam.com/assets/images/chef/curd-rice.jpg';
  }
  if (/\bkaju curry\b/.test(name)) {
    return 'https://tailyam.com/cdn/shop/articles/Kaju_Curry.png?v=1745148537';
  }
  if (/\bcrispy baby corn\b/.test(name)) {
    return 'https://cdn.craftmymeals.com/recipes/chilli-baby-corn.webp';
  }
  if (/\bveg manchurian balls?\b/.test(name)) {
    return 'https://www.indianhealthyrecipe.com/wp-content/uploads/2024/01/sEme9gIbJH6e5-UnyX4ZHxFrhdn9Ew01XyF9OICPjGw.webp';
  }
  if (/^baby corn$/.test(name)) {
    return 'https://3.bp.blogspot.com/-MKohNM--c_w/W18tPEYPRjI/AAAAAAAAAOc/v6r7iV-vJF0MU48VcO4lKEuO25N3a6mbACLcBGAs/s1600/IMG_6634.jpeg';
  }
  if (/^mushroom$/.test(name)) {
    return 'https://revisfoodography.com/wp-content/uploads/2017/02/mushroom-65-main-500x500.jpg';
  }
  if (/\bhoney chilli potato\b/.test(name)) {
    return 'https://b.zmtcdn.com/data/pictures/chains/5/21435255/59ab6c4bd2584cf7942a118423137dd3.png';
  }
  if (/^gobi$/.test(name)) {
    return 'https://www.boldsky.com/img/1200x60x675/2021/07/img-20210728-wa0016-1627476057.jpg';
  }
  if (/soft\s*drinks?|cool\s*drinks?|cold\s*drinks?|coke|cola|soda|sprite|pepsi|fanta/.test(name)) {
    return 'https://images.unsplash.com/flagged/photo-1567861248188-7f920f024c8c?auto=format&fit=crop&w=900&q=80';
  }
  if (/egg/.test(name) && /biryani/.test(name)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/3/3a/An_Egg_Biryani.jpg';
  }
  if (/prawns?/.test(name) && /biryani/.test(name)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/3/30/Prawn_Biryani%2C_Hyderabad.jpg';
  }
  if (/mutton|lamb/.test(name) && /biryani/.test(name)) {
    return 'https://upload.wikimedia.org/wikipedia/commons/e/e8/MUTTON_BIRYANI.jpg';
  }
  if (/egg/.test(name)) {
    return 'https://images.unsplash.com/photo-1764315197254-94385571df22?auto=format&fit=crop&w=900&q=80';
  }
  if (/prawns?/.test(name)) {
    return 'https://images.unsplash.com/photo-1569172131007-4954763443d2?auto=format&fit=crop&w=900&q=80';
  }
  if (/\b(chapathi|chapati)\b/.test(name)) {
    return 'https://images.unsplash.com/photo-1600935926387-12d9b03066f0?auto=format&fit=crop&w=900&q=80';
  }
  if (/mutton|lamb/.test(name)) {
    return 'https://images.unsplash.com/photo-1606843046080-45bf7a23c39f?auto=format&fit=crop&w=900&q=80';
  }
  if (/chicken|natu kodi/.test(name) && /curry|masala/.test(name)) {
    return 'https://images.unsplash.com/photo-1742599361539-f096753d1100?auto=format&fit=crop&w=900&q=80';
  }
  if (/paneer/.test(name) && /curry|masala/.test(name)) {
    return 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80';
  }
  if (/dal/.test(name)) {
    return 'https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80';
  }

  if (/soup/.test(name)) {
    return nonVeg
      ? 'https://images.unsplash.com/photo-1576874762348-f74e25831a92?auto=format&fit=crop&w=900&q=80'
      : 'https://images.unsplash.com/photo-1707271914006-627b89038143?auto=format&fit=crop&w=900&q=80';
  }
  if (/biryani|pulao/.test(name)) {
    return nonVeg
      ? 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=900&q=80'
      : 'https://images.unsplash.com/photo-1789992252165-28c05878c442?auto=format&fit=crop&w=900&q=80';
  }
  if (/naan|roti|kulcha|parota|paratha|pulka/.test(name)) {
    return 'https://images.unsplash.com/photo-1655979284091-eea0e93405ee?auto=format&fit=crop&w=900&q=80';
  }
  if (/fish/.test(name)) return 'https://images.unsplash.com/photo-1556814901-18c866c057da?auto=format&fit=crop&w=900&q=80';
  if (nonVeg) return 'https://images.unsplash.com/photo-1697155406147-7d640cbba0e7?auto=format&fit=crop&w=900&q=80';
  if (/paneer|tikka|kebab/.test(name)) {
    return 'https://images.unsplash.com/photo-1701579231320-cc2f7acad3cd?auto=format&fit=crop&w=900&q=80';
  }
  return 'https://images.unsplash.com/photo-1657186618738-9dfbcee196b7?auto=format&fit=crop&w=900&q=80';
};

/** Recognize old built-in URLs so stale database/cart snapshots can be corrected. */
export const needsFoodPhotoCorrection = (imageUrl: string | undefined, name: string, foodType?: string | null): boolean => {
  if (!imageUrl) return false;
  const knownCatalogPhoto = /photo-(1567861248188-7f920f024c8c|1569172131007-4954763443d2|1576874762348-f74e25831a92|1600935926387-12d9b03066f0|1606843046080-45bf7a23c39f|1631452180519-c014fe946bc7|1631515243349-e0cb75fb8d3a|1655979284091-eea0e93405ee|1657186618738-9dfbcee196b7|1697155406147-7d640cbba0e7|1701579231320-cc2f7acad3cd|1701579231378-3726490a407b|1705359573325-f2006d5e459f|1707271914006-627b89038143|1742599361539-f096753d1100|1764315197254-94385571df22)/.test(imageUrl)
    || /An_Egg_Biryani|Prawn_Biryani|MUTTON_BIRYANI/.test(imageUrl);
  return knownCatalogPhoto && imageUrl !== dishPhotoFor(name, foodType);
};
