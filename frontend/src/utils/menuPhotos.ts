export type MenuFoodType = 'VEG' | 'NON_VEG';

export const resolveFoodType = (name: string, declaredType?: string | null): MenuFoodType => {
  if (declaredType === 'VEG' || declaredType === 'NON_VEG') return declaredType;
  return /chicken|mutton|fish|prawns?|\begg\b|tangadi|wings|lasuni|reshmi|haryali|achari|natu kodi/i.test(name)
    ? 'NON_VEG'
    : 'VEG';
};

/** Stock serving-suggestion images selected by dish family and veg status. */
export const dishPhotoFor = (dishName: string, declaredType?: string | null): string => {
  const name = dishName.toLowerCase();
  const nonVeg = resolveFoodType(dishName, declaredType) === 'NON_VEG';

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
