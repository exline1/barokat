// src/constants/foodImages.js
export const FOOD_IMAGES = {
  // Oshlar
  'osh': 'https://images.unsplash.com/photo-1694670049565-df8c23e8b3d6?w=400&q=80',
  'palov': 'https://images.unsplash.com/photo-1694670049565-df8c23e8b3d6?w=400&q=80',
  
  // Sho'rvalar
  'shorva': 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
  'mastava': 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80',
  'lagman': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80',
  
  // Kaboblar
  'shashlik': 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=400&q=80',
  'kabob': 'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=400&q=80',
  
  // Somsa va non
  'somsa': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80',
  'non': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',
  
  // Manti va chuchvara
  'manti': 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&q=80',
  'chuchvara': 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&q=80',
  
  // Salatlar
  'salat': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80',
  'achichuk': 'https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?w=400&q=80',
  
  // Ichimliklar
  'choy': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80',
  'kompot': 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80',
  'sharbat': 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80',
  
  // Default (noma'lum taom)
  'default': 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
};

// Taom nomiga qarab rasm qaytaruvchi funksiya
export function getFoodImage(productName, imageUrl) {
  if (imageUrl && imageUrl.startsWith('http')) return imageUrl;
  
  const nameLower = (productName || '').toLowerCase();
  
  for (const [key, url] of Object.entries(FOOD_IMAGES)) {
    if (nameLower.includes(key)) return url;
  }
  
  return FOOD_IMAGES['default'];
}
