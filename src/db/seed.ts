import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  admins,
  businessHours,
  galleryImages,
  menuCategories,
  menuItems,
  restaurantServices,
  restaurantSettings,
  testimonials,
} from './schema.ts';

const IMAGES = {
  thakali: '/src/assets/images/hero_thakali_platter_1796649753564.jpg',
  interior: '/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg',
  momo: '/src/assets/images/dish_momo_platter_1796649753663.jpg',
  tandoori: '/src/assets/images/dish_tandoori_curry_1796649754570.jpg',
  cafe: '/src/assets/images/cafe_coffee_bakery_1796649754834.jpg',
  drinksIceCream: '/src/assets/images/dessert_ice_cream_drinks_1796649754669.jpg',
};

const INITIAL_CATEGORIES = [
  {
    slug: 'thakali-parikar-set',
    name: 'Thakali Parikar Set',
    nepaliName: 'थकाली खाना सेट',
    sectionGroup: 'thakali',
    description:
      'Local starchy rice, tempered black lentils, seasonal local vegetable, tempered greens, Aloo Fry, rough-cut salad, tomato chutney, curd, and traditional condiments.',
    sortOrder: 1,
  },
  {
    slug: 'momo',
    name: 'Mo:Mo',
    nepaliName: 'म:म',
    sectionGroup: 'kitchen',
    description:
      'Handcrafted Nepali dumplings served Steamed, Fried, Pan-Seared Kothey, Jhol, Chilly, or Sadheko.',
    sortOrder: 2,
  },
  {
    slug: 'curry',
    name: 'Curry',
    nepaliName: 'करी परिकार',
    sectionGroup: 'thakali',
    description:
      'Slow-simmered lentils, paneer delicacies, and traditional chicken, fish, and mutton curries.',
    sortOrder: 3,
  },
  {
    slug: 'tandoori-fusion',
    name: 'Tandoori Fusion',
    nepaliName: 'तन्दुरी फ्युजन',
    sectionGroup: 'kitchen',
    description: 'Charcoal-grilled smoky meats and paneer straight from the clay tandoor.',
    sortOrder: 4,
  },
  {
    slug: 'tandoori-roti',
    name: 'Tandoori Roti & Naan',
    nepaliName: 'रोटी र नान',
    sectionGroup: 'thakali',
    description: 'Fresh clay-oven flatbreads brushed with butter or roasted garlic.',
    sortOrder: 5,
  },
  {
    slug: 'rice-pulao-biryani',
    name: 'Rice / Pulao / Biryani',
    nepaliName: 'राइस र बिरयानी',
    sectionGroup: 'thakali',
    description: 'Fragrant basmati rice plates and layered aromatic biryanis.',
    sortOrder: 6,
  },
  {
    slug: 'veg-starters',
    name: 'Veg Starters',
    nepaliName: 'भेज स्टार्टर्स',
    sectionGroup: 'kitchen',
    description: 'Mustang Aloo, Peanut & Wai Wai Sadheko, chilli paneer, and crisp bar bites.',
    sortOrder: 7,
  },
  {
    slug: 'non-veg-starters',
    name: 'Non-Veg Starters',
    nepaliName: 'नन-भेज स्टार्टर्स',
    sectionGroup: 'kitchen',
    description: 'Traditional Nepali Choila, Tass, Mutton Bhutuwa, and sizzling chicken plates.',
    sortOrder: 8,
  },
  {
    slug: 'soup-salad',
    name: 'Soup & Salad',
    nepaliName: 'सुप र सलाद',
    sectionGroup: 'kitchen',
    description: 'Warm comforting soups and crisp seasonal salads prepared fresh to order.',
    sortOrder: 9,
  },
  {
    slug: 'noodles',
    name: 'Noodles',
    nepaliName: 'चाउमिन / नुडल्स',
    sectionGroup: 'kitchen',
    description: 'Wok-tossed noodles with Nepali spices, fresh vegetables, egg, or chicken.',
    sortOrder: 10,
  },
  {
    slug: 'pizza',
    name: 'Pizza',
    nepaliName: 'पिज्जा',
    sectionGroup: 'cafe',
    description: 'Freshly baked Medium & Large hand-stretched pizzas with house-special toppings.',
    sortOrder: 11,
  },
  {
    slug: 'burger-sandwich',
    name: 'Burger & Sandwich',
    nepaliName: 'बर्गर र स्यान्डविच',
    sectionGroup: 'cafe',
    description: 'Grilled club sandwiches, crispy burgers, and cafe classics.',
    sortOrder: 12,
  },
  {
    slug: 'spaghetti-pasta',
    name: 'Spaghetti & Pasta',
    nepaliName: 'पास्ता र स्पेगेटी',
    sectionGroup: 'cafe',
    description: 'Creamy Carbonara, Penne Rose, Bolognese, and spicy Arrabbiata plates.',
    sortOrder: 13,
  },
  {
    slug: 'cafe-coffee-bakery',
    name: 'Coffee & Bakery',
    nepaliName: 'कफी र बेकरी',
    sectionGroup: 'cafe',
    description:
      'Freshly brewed espresso drinks, iced coffees, and daily bakery treats from our Coffee & Bakery counter.',
    sortOrder: 14,
  },
  {
    slug: 'drinks-ice-cream',
    name: 'Drinks & Ice Cream',
    nepaliName: 'पेय पदार्थ र आइसक्रिम',
    sectionGroup: 'beverages',
    description:
      'Refreshing coolers, Astra Bar beverages, and Cream Bell ice cream scoops served in-house.',
    sortOrder: 15,
  },
];

type SeedItem = {
  categorySlug: string;
  name: string;
  nepaliName?: string;
  description?: string;
  priceNpr: number | null;
  priceDisplay: string;
  dietary: 'veg' | 'non-veg' | 'egg' | 'unspecified';
  itemType: 'food' | 'beverage' | 'dessert';
  imageUrl: string;
  isFeatured?: boolean;
  isVerifiedOriginal?: boolean;
};

const INITIAL_ITEMS: SeedItem[] = [
  // 1. Thakali Parikar Set
  {
    categorySlug: 'thakali-parikar-set',
    name: 'Veg Thakali Set',
    nepaliName: 'भेज थकाली खाना सेट',
    description: 'Local starchy rice, tempered black lentils, seasonal local vegetable, tempered greens, Aloo Fry, salad, tomato chutney & curd.',
    priceNpr: 290,
    priceDisplay: 'Rs. 290',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
    isFeatured: true,
  },
  {
    categorySlug: 'thakali-parikar-set',
    name: 'Paneer / Mushroom Thakali Set',
    nepaliName: 'पनिर / च्याउ थकाली सेट',
    description: 'Complete traditional Thakali platter paired with spiced paneer or mushroom gravy.',
    priceNpr: 400,
    priceDisplay: 'Rs. 400',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
  },
  {
    categorySlug: 'thakali-parikar-set',
    name: 'Chicken Thakali Set',
    nepaliName: 'चिकेन थकाली खाना सेट',
    description: 'Signature Thakali brass platter with slow-cooked local spiced chicken curry and pure ghee.',
    priceNpr: 450,
    priceDisplay: 'Rs. 450',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
    isFeatured: true,
  },
  {
    categorySlug: 'thakali-parikar-set',
    name: 'Fish Thakali Set',
    nepaliName: 'माछा थकाली खाना सेट',
    description: 'Traditional Thakali Khana served with aromatic homestyle spiced fish curry.',
    priceNpr: 500,
    priceDisplay: 'Rs. 500',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
  },
  {
    categorySlug: 'thakali-parikar-set',
    name: 'Mutton Thakali Set',
    nepaliName: 'मटन थकाली खाना सेट',
    description: 'Our finest Thakali Khana Set with tender slow-braised Nepali mutton curry and traditional accompaniments.',
    priceNpr: 550,
    priceDisplay: 'Rs. 550',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
    isFeatured: true,
  },

  // 2. Mo:Mo
  {
    categorySlug: 'momo',
    name: 'Veg Mo:Mo (Steam / Fried)',
    description: 'Freshly steamed or golden fried vegetable dumplings with house tomato achar.',
    priceNpr: 190,
    priceDisplay: 'Rs. 190',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'momo',
    name: 'Veg Kothey Mo:Mo',
    description: 'Pan-seared vegetable dumplings with crisp golden bottoms and soft tops.',
    priceNpr: 220,
    priceDisplay: 'Rs. 220',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'momo',
    name: 'Veg Jhol / Chilly Mo:Mo',
    description: 'Served either steeped in spiced sesame-tomato jhol or wok-tossed in chilly glaze.',
    priceNpr: 260,
    priceDisplay: 'Rs. 260',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'momo',
    name: 'Chicken Mo:Mo (Steam / Fried)',
    description: 'Juicy minced chicken dumplings seasoned with ginger, garlic, and Nepali herbs.',
    priceNpr: 220,
    priceDisplay: 'Rs. 220',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
    isFeatured: true,
  },
  {
    categorySlug: 'momo',
    name: 'Chicken Kothey Mo:Mo',
    description: 'Half pan-seared, half steamed chicken dumplings served with roasted tomato chutney.',
    priceNpr: 250,
    priceDisplay: 'Rs. 250',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
    isFeatured: true,
  },
  {
    categorySlug: 'momo',
    name: 'Chicken Jhol / Chilly Mo:Mo',
    description: 'Signature chicken momos drenched in warm spicy jhol or stir-fried chilly sauce.',
    priceNpr: 320,
    priceDisplay: 'Rs. 320',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
    isFeatured: true,
  },
  {
    categorySlug: 'momo',
    name: 'Sadheko Mo:Mo (Veg / Chicken)',
    description: 'Steamed dumplings tossed in zesty timur, mustard oil, onions, and fresh coriander.',
    priceNpr: 260,
    priceDisplay: 'Rs. 260 / 320',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },

  // 3. Curry
  {
    categorySlug: 'curry',
    name: 'Yellow Dal Fry / Tadka',
    description: 'Comforting yellow lentils tempered with cumin, garlic, and dried red chillies.',
    priceNpr: 240,
    priceDisplay: 'Rs. 240 / 260',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Mix Veg Curry',
    priceNpr: 350,
    priceDisplay: 'Rs. 350',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Muttor Paneer',
    priceNpr: 380,
    priceDisplay: 'Rs. 380',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Kadhai Paneer',
    priceNpr: 490,
    priceDisplay: 'Rs. 490',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Paneer Butter Masala',
    description: 'Cubes of cottage cheese simmered in a velvety spiced tomato-butter gravy.',
    priceNpr: 540,
    priceDisplay: 'Rs. 540',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'curry',
    name: 'Kadhai Chicken',
    priceNpr: 490,
    priceDisplay: 'Rs. 490',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Chicken Curry',
    priceNpr: 540,
    priceDisplay: 'Rs. 540',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Fish Curry',
    priceNpr: 550,
    priceDisplay: 'Rs. 550',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Mutton Curry',
    description: 'Bone-in local goat curry slow-cooked with aromatic whole spices.',
    priceNpr: 620,
    priceDisplay: 'Rs. 620',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'curry',
    name: 'Mutton Rogan Josh',
    priceNpr: 670,
    priceDisplay: 'Rs. 670',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'curry',
    name: 'Mutton Kadhai',
    priceNpr: 640,
    priceDisplay: 'Rs. 640',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },

  // 4. Tandoori Fusion
  {
    categorySlug: 'tandoori-fusion',
    name: 'Tandoori Chicken (Half / Full)',
    description: 'Yogurt and spiced-marinated chicken roasted over charcoal in our clay tandoor.',
    priceNpr: 650,
    priceDisplay: 'Rs. 650 / 1200',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'tandoori-fusion',
    name: 'Chicken Tikka',
    priceNpr: 570,
    priceDisplay: 'Rs. 570',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'tandoori-fusion',
    name: 'Paneer Tikka',
    priceNpr: 530,
    priceDisplay: 'Rs. 530',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'tandoori-fusion',
    name: 'Chicken Seek Kebab',
    priceNpr: 570,
    priceDisplay: 'Rs. 570',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },

  // 5. Tandoori Roti & Naan
  {
    categorySlug: 'tandoori-roti',
    name: 'Tandoori Roti (Plain / Butter)',
    priceNpr: 40,
    priceDisplay: 'Rs. 40 / 60',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'tandoori-roti',
    name: 'Naan',
    priceNpr: 80,
    priceDisplay: 'Rs. 80',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'tandoori-roti',
    name: 'Butter Naan',
    priceNpr: 110,
    priceDisplay: 'Rs. 110',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'tandoori-roti',
    name: 'Garlic Naan',
    priceNpr: 140,
    priceDisplay: 'Rs. 140',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },

  // 6. Rice / Pulao / Biryani
  {
    categorySlug: 'rice-pulao-biryani',
    name: 'Plain Rice',
    priceNpr: 150,
    priceDisplay: 'Rs. 150',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
  },
  {
    categorySlug: 'rice-pulao-biryani',
    name: 'Jeera Rice',
    priceNpr: 200,
    priceDisplay: 'Rs. 200',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.thakali,
  },
  {
    categorySlug: 'rice-pulao-biryani',
    name: 'Veg Biryani',
    priceNpr: 430,
    priceDisplay: 'Rs. 430',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'rice-pulao-biryani',
    name: 'Chicken Biryani',
    description: 'Fragrant long-grain basmati layered with spiced chicken, mint, and fried onions.',
    priceNpr: 540,
    priceDisplay: 'Rs. 540',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'rice-pulao-biryani',
    name: 'Mutton Biryani',
    priceNpr: 650,
    priceDisplay: 'Rs. 650',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },

  // 7. Veg Starters
  {
    categorySlug: 'veg-starters',
    name: 'Papad (Dry / Fry)',
    priceNpr: 50,
    priceDisplay: 'Rs. 50 / 70',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Masala Papad',
    priceNpr: 170,
    priceDisplay: 'Rs. 170',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Peanut Sadheko',
    priceNpr: 180,
    priceDisplay: 'Rs. 180',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Wai Wai Sadheko',
    priceNpr: 150,
    priceDisplay: 'Rs. 150',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Cashew',
    priceNpr: 550,
    priceDisplay: 'Rs. 550',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Mustang Aloo',
    description: 'Crispy fried Himalayan potato wedges tossed in jimbu, chilli flakes, and aromatic spices.',
    priceNpr: 270,
    priceDisplay: 'Rs. 270',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
    isFeatured: true,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Potato Wedges',
    priceNpr: 230,
    priceDisplay: 'Rs. 230',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Veg Manchurian (Dry / Gravy)',
    priceNpr: 280,
    priceDisplay: 'Rs. 280',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'French Fries',
    priceNpr: 240,
    priceDisplay: 'Rs. 240',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Chips Chilly',
    priceNpr: 300,
    priceDisplay: 'Rs. 300',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Sweet Corn (Boil / Fry / Chilli)',
    priceNpr: 240,
    priceDisplay: 'Rs. 240 / 260 / 290',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Mushroom (Chilly / Szechuan)',
    priceNpr: 290,
    priceDisplay: 'Rs. 290 / 340',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Paneer (Chilly / Szechuan)',
    priceNpr: 350,
    priceDisplay: 'Rs. 350 / 370',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'veg-starters',
    name: 'Veg Sauté (Paneer, Peas, Beans, Mushroom)',
    priceNpr: 260,
    priceDisplay: 'Rs. 260',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },

  // 8. Non-Veg Starters
  {
    categorySlug: 'non-veg-starters',
    name: 'Chilly Chicken',
    description: 'Crispy chicken tossed with bell peppers, onions, green chillies, and savoury garlic glaze.',
    priceNpr: 360,
    priceDisplay: 'Rs. 360',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Choila',
    description: 'Char-grilled spiced chicken marinated in roasted mustard oil, ginger, garlic, and dry chillies.',
    priceNpr: 400,
    priceDisplay: 'Rs. 400',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Roast',
    priceNpr: 390,
    priceDisplay: 'Rs. 390',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Manchurian',
    priceNpr: 370,
    priceDisplay: 'Rs. 370',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Szechuan Chicken',
    priceNpr: 480,
    priceDisplay: 'Rs. 480',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Tass (Chicken / Mutton)',
    description: 'Signature pan-fried Nepali Tass served sizzling on a hot skillet.',
    priceNpr: 520,
    priceDisplay: 'Rs. 520 / 650',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Dragon Chicken',
    priceNpr: 490,
    priceDisplay: 'Rs. 490',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Crispy Chicken',
    priceNpr: 480,
    priceDisplay: 'Rs. 480',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Hot Wings',
    priceNpr: 450,
    priceDisplay: 'Rs. 450',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Lollipop',
    priceNpr: 450,
    priceDisplay: 'Rs. 450',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Sausage (Boil / Fry)',
    priceNpr: 350,
    priceDisplay: 'Rs. 350',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Chicken Saute',
    priceNpr: 480,
    priceDisplay: 'Rs. 480',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Timur Chicken',
    priceNpr: 440,
    priceDisplay: 'Rs. 440',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Grilled Chicken',
    priceNpr: 495,
    priceDisplay: 'Rs. 495',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Mutton Bhutuwa',
    priceNpr: 540,
    priceDisplay: 'Rs. 540',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },
  {
    categorySlug: 'non-veg-starters',
    name: 'Duck Choila',
    priceNpr: 600,
    priceDisplay: 'Rs. 600',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.tandoori,
  },

  // 9. Soup & Salad
  {
    categorySlug: 'soup-salad',
    name: 'Clear Soup (Veg / Chicken)',
    priceNpr: 170,
    priceDisplay: 'Rs. 170 / 220',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Hot & Sour Soup (Veg / Chicken)',
    priceNpr: 210,
    priceDisplay: 'Rs. 210 / 250',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Cream of Mushroom Soup',
    priceNpr: 290,
    priceDisplay: 'Rs. 290',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Cream of Chicken Soup',
    priceNpr: 290,
    priceDisplay: 'Rs. 290',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Green Salad',
    priceNpr: 180,
    priceDisplay: 'Rs. 180',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Nepali Salad',
    priceNpr: 220,
    priceDisplay: 'Rs. 220',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'soup-salad',
    name: 'Fruits Salad',
    priceNpr: 425,
    priceDisplay: 'Rs. 425',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.drinksIceCream,
  },

  // 10. Noodles
  {
    categorySlug: 'noodles',
    name: 'Veg Noodles',
    priceNpr: 190,
    priceDisplay: 'Rs. 190',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Paneer Noodles',
    priceNpr: 250,
    priceDisplay: 'Rs. 250',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Mushroom Noodles',
    priceNpr: 250,
    priceDisplay: 'Rs. 250',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Egg Noodles',
    priceNpr: 200,
    priceDisplay: 'Rs. 200',
    dietary: 'egg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Chicken Noodles',
    priceNpr: 250,
    priceDisplay: 'Rs. 250',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Mixed Noodles',
    priceNpr: 325,
    priceDisplay: 'Rs. 325',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Singapore Noodles (Veg / Non-Veg)',
    priceNpr: 240,
    priceDisplay: 'Rs. 240 / 270',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },
  {
    categorySlug: 'noodles',
    name: 'Chilly Garlic Noodles',
    priceNpr: 270,
    priceDisplay: 'Rs. 270',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.momo,
  },

  // 11. Pizza
  {
    categorySlug: 'pizza',
    name: 'Veg Mexican Pizza (M / L)',
    description: 'Cheese, tomato & oregano.',
    priceNpr: 495,
    priceDisplay: 'Rs. 495 / 790',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'pizza',
    name: 'Mushroom & Corn Delight Pizza (M / L)',
    description: 'Alafungi mushroom & sweet corn blend.',
    priceNpr: 510,
    priceDisplay: 'Rs. 510 / 870',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'pizza',
    name: 'Paneer Tikka Pizza (M / L)',
    priceNpr: 530,
    priceDisplay: 'Rs. 530 / 890',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'pizza',
    name: 'Mexican Chicken Pizza (M / L)',
    priceNpr: 680,
    priceDisplay: 'Rs. 680 / 1050',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'pizza',
    name: 'Chicken Tikka Pizza (M / L)',
    description: 'Chicken tikka, sausage, tomato sauce & mozzarella cheese.',
    priceNpr: null,
    priceDisplay: 'Ask Server',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'pizza',
    name: 'Bhairahawa Cafe Special Veg Pizza (M / L)',
    description: 'Grilled veg, mushroom, corn, paneer, tikka, cheese & tomato herbs.',
    priceNpr: 550,
    priceDisplay: 'Rs. 550 / 980',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
    isFeatured: true,
  },
  {
    categorySlug: 'pizza',
    name: 'Bhairahawa Cafe Special Chicken Pizza (M / L)',
    description: 'Grilled chicken, sausage, mushroom, corn, cheese & tomato herbs.',
    priceNpr: 620,
    priceDisplay: 'Rs. 620 / 950',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
    isFeatured: true,
  },
  {
    categorySlug: 'pizza',
    name: 'Extra Cheese',
    priceNpr: 110,
    priceDisplay: 'Rs. 110',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },

  // 12. Burger & Sandwich
  {
    categorySlug: 'burger-sandwich',
    name: 'Veg Burger',
    priceNpr: 250,
    priceDisplay: 'Rs. 250',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Chicken Burger',
    priceNpr: 320,
    priceDisplay: 'Rs. 320',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Crispy Chicken Burger',
    priceNpr: 400,
    priceDisplay: 'Rs. 400',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Veg Sandwich',
    priceNpr: 290,
    priceDisplay: 'Rs. 290',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Cheese Grilled Sandwich',
    priceNpr: 330,
    priceDisplay: 'Rs. 330',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Club Sandwich (White / Brown Bread)',
    priceNpr: 450,
    priceDisplay: 'Rs. 450 / 550',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Peri Peri Chicken Sandwich',
    priceNpr: 400,
    priceDisplay: 'Rs. 400',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Grilled Chicken Sandwich',
    priceNpr: 450,
    priceDisplay: 'Rs. 450',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'burger-sandwich',
    name: 'Tuna Sandwich',
    priceNpr: 500,
    priceDisplay: 'Rs. 500',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },

  // 13. Spaghetti & Pasta
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Chicken Carbonara Pasta',
    priceNpr: 480,
    priceDisplay: 'Rs. 480',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Chicken Spaghetti Bolognese',
    priceNpr: 420,
    priceDisplay: 'Rs. 420',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Grilled Chicken Pasta',
    priceNpr: 450,
    priceDisplay: 'Rs. 450',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Chicken Penne Rose Pasta',
    priceNpr: 420,
    priceDisplay: 'Rs. 420',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Chicken Arabita Pasta',
    priceNpr: 400,
    priceDisplay: 'Rs. 400',
    dietary: 'non-veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Veg Carbonara Pasta',
    priceNpr: 380,
    priceDisplay: 'Rs. 380',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Veg Penne Rose Pasta',
    priceNpr: 350,
    priceDisplay: 'Rs. 350',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },
  {
    categorySlug: 'spaghetti-pasta',
    name: 'Veg Arabita Pasta',
    priceNpr: 340,
    priceDisplay: 'Rs. 340',
    dietary: 'veg',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
  },

  // 14. Coffee & Bakery (No invented line-item prices)
  {
    categorySlug: 'cafe-coffee-bakery',
    name: 'Artisan Espresso, Cappuccino & Latte',
    description: 'Hand-pulled espresso beverages crafted daily at our Coffee & Bakery bar (prices updated in-cafe & via Admin).',
    priceNpr: null,
    priceDisplay: 'In-Cafe Menu',
    dietary: 'veg',
    itemType: 'beverage',
    imageUrl: IMAGES.cafe,
    isFeatured: true,
    isVerifiedOriginal: true,
  },
  {
    categorySlug: 'cafe-coffee-bakery',
    name: 'Iced Coffee & Cold Brew Specialties',
    description: 'Chilled espresso pours served over crystal ice for Bhairahawa afternoons and late-evening cafe hours.',
    priceNpr: null,
    priceDisplay: 'In-Cafe Menu',
    dietary: 'veg',
    itemType: 'beverage',
    imageUrl: IMAGES.drinksIceCream,
    isVerifiedOriginal: true,
  },
  {
    categorySlug: 'cafe-coffee-bakery',
    name: 'Fresh Bakery Pastries & Bakes',
    description: 'Daily baked croissants, sweet pastries, and cafe accompaniments from our Coffee & Bakery counter.',
    priceNpr: null,
    priceDisplay: 'In-Cafe Menu',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: IMAGES.cafe,
    isVerifiedOriginal: true,
  },

  // 15. Drinks & Ice Cream (No invented line-item prices)
  {
    categorySlug: 'drinks-ice-cream',
    name: 'Astra Bar Coolers & Mocktails',
    description: 'Citrus mint coolers, house mocktails, and refreshing non-alcoholic beverages served at Astra Bar & Dining.',
    priceNpr: null,
    priceDisplay: 'In-Cafe Menu',
    dietary: 'veg',
    itemType: 'beverage',
    imageUrl: IMAGES.drinksIceCream,
    isVerifiedOriginal: true,
  },
  {
    categorySlug: 'drinks-ice-cream',
    name: 'Cream Bell Ice Cream Scoops & Sundaes',
    description: 'Assorted Cream Bell ice cream flavours available at our dessert counter.',
    priceNpr: null,
    priceDisplay: 'In-Cafe Menu',
    dietary: 'veg',
    itemType: 'dessert',
    imageUrl: IMAGES.drinksIceCream,
    isFeatured: true,
    isVerifiedOriginal: true,
  },
];

const INITIAL_GALLERY = [
  {
    title: 'Authentic Thakali Parikar Set',
    caption: 'Traditional brass platter with steamed rice, pure ghee, black dal, saag, aloo fry & house achar.',
    category: 'Thakali Khana',
    imageUrl: IMAGES.thakali,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    title: 'Buddha Chowk Dining Hall & Cafe Bar',
    caption: 'Warm terracotta brickwork, amber lighting, and family dining tables at Bhairahawa Cafe & Thakali.',
    category: 'Restaurant Interior',
    imageUrl: IMAGES.interior,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    title: 'Handcrafted Steam & Kothey Mo:Mo',
    caption: 'Served hot from the kitchen with roasted tomato and timur jhol.',
    category: 'Food & Specialties',
    imageUrl: IMAGES.momo,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    title: 'Clay-Oven Tandoori & Slow-Simmered Mutton',
    caption: 'Smoky tandoori platter paired with copper-bowl mutton curry and garlic butter naan.',
    category: 'Food & Specialties',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
    sortOrder: 4,
  },
  {
    title: 'Coffee & Bakery Morning Pour',
    caption: 'Velvety latte art alongside flaky butter pastries at our cafe bar.',
    category: 'Cafe & Coffee',
    imageUrl: IMAGES.cafe,
    isFeatured: true,
    sortOrder: 5,
  },
  {
    title: 'Ice Cream & Refreshing House Coolers',
    caption: 'Artisan ice cream scoops paired with iced caramel coffee and mint lemon coolers.',
    category: 'Cafe & Coffee',
    imageUrl: IMAGES.drinksIceCream,
    isFeatured: false,
    sortOrder: 6,
  },
  {
    title: 'Evening Hospitality & Family Gatherings',
    caption: 'A welcoming gathering place for families, friends, and travellers visiting Lumbini.',
    category: 'Restaurant Ambience',
    imageUrl: IMAGES.interior,
    isFeatured: false,
    sortOrder: 7,
  },
  {
    title: 'Group Feasts & Celebrations',
    caption: 'Spacious dining tables designed for birthdays, reunions, and traditional Thakali feasts.',
    category: 'Events & Celebrations',
    imageUrl: IMAGES.thakali,
    isFeatured: false,
    sortOrder: 8,
  },
];

const INITIAL_SETTINGS: Record<string, string> = {
  business_name: 'Bhairahawa Cafe & Thakali Restaurant',
  legal_name: 'Bhairahawa Cafe & Thakali Pvt Ltd',
  slogan: 'Authentic Taste. Warm Hospitality.',
  nepali_motto: 'अतिथि देवो भवः',
  announcement_text: 'Authentic Thakali Khana & Specialty Coffee Daily · Buddha Chowk, Bhairahawa · +977-71-588555',
  hero_heading: 'A Taste of Tradition, A Place to Belong.',
  hero_subheading:
    'Where authentic Nepali Thakali culinary heritage meets modern specialty coffee culture at the heart of Buddha Chowk, Bhairahawa.',
  brand_intro:
    'Founded on January 15, 2023, Bhairahawa Cafe & Thakali Restaurant brings together traditional Thakali hospitality, freshly crafted momos, charcoal tandoori classics, and modern cafe culture for families, friends, and travellers en route to Lumbini.',
  about_story:
    'Inspired by the timeless Nepali ethos of Atithi Devo Bhava — treating every guest with heartfelt warmth — our kitchen pairs slow-cooked Mustang Thakali platters with a lively contemporary cafe, bakery, and outdoor Astra Bar courtyard in Siddharthanagar.',
  about_timeline: JSON.stringify([
    {
      year: 'Jan 15, 2023',
      title: 'The Beginning at Buddha Chowk',
      summary:
        'Opened our doors in Bhairahawa as a welcoming neighbourhood cafe dedicated to fresh coffee, handcrafted momos, and warm conversation.',
    },
    {
      year: '2024',
      title: 'Expanded 24/7 Cafe Identity',
      summary:
        'Introduced round-the-clock cafe hospitality and expanded our Coffee & Bakery counter for late-night travellers and local regulars.',
    },
    {
      year: '2025',
      title: 'A Beloved Gathering Destination',
      summary:
        'Grew into one of Rupandehi’s favourite hangouts for families, students, and Lumbini visitors with Astra Bar & courtyard dining.',
    },
    {
      year: 'May 2026',
      title: 'Thakali Restaurant Expansion',
      summary:
        'Launched our larger dedicated Thakali Dining Hall celebrating traditional brass-platter Thakali Parikar Sets and clay-oven cuisine.',
    },
  ]),
  address: 'Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal',
  postal_code: '32900',
  latitude: '27.5174544',
  longitude: '83.4538741',
  landline: '+977-71-588555',
  mobile_whatsapp: '+977-9715188555',
  email: 'info@bhwcafe.com',
  facebook_url: 'https://www.facebook.com/bhwcafe',
  instagram_url: 'https://www.instagram.com/bhwcafethakali/',
  tiktok_url: 'https://www.tiktok.com/@bhwcafethakali',
  website_url: 'https://www.bhwcafe.com/',
  footer_note: 'All menu prices are in NPR and inclusive of 13% VAT.',
  services_heading: 'Crafted Hospitality for Every Table & Occasion.',
  services_subheading:
    'From authentic Mustang-style Thakali family meals and all-day specialty coffee to private celebrations, Lumbini tour group dining, and fresh takeaway orders at Buddha Chowk.',
};

const INITIAL_SERVICES = [
  {
    title: 'Authentic Thakali Family Dining',
    nepaliSubtitle: 'मौलिक थकाली पारिवारिक भान्छा',
    categoryLabel: 'Thakali Kitchen',
    description:
      'Experience unhurried brass-platter hospitality in our expanded Thakali Dining Hall. Served fresh with local starchy rice, tempered black lentils, seasonal greens, gundruk, tomato-timur chutney, pure ghee, and your choice of Veg, Paneer, Chicken, Fish, or Mutton.',
    highlights:
      'Generous refills of dal, rice & seasonal vegetables\nPrepared fresh with traditional Mustang spices & jimbu\nComfortable family seating for lunch & dinner',
    timingOrCapacity: '11:00 AM – 10:00 PM Daily · Family Tables',
    priceNote: 'Thakali Sets from Rs. 290',
    imageUrl: IMAGES.thakali,
    isFeatured: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    title: 'Specialty Coffee, Bakery & All-Day Cafe',
    nepaliSubtitle: 'एस्प्रेसो कफी र ताजा बेकरी सेवा',
    categoryLabel: 'Coffee & Cafe',
    description:
      'Designed for morning coffee rituals, casual meetings, students, and friends catching up over freshly pulled espresso, iced caramel lattes, bakery pastries, handcrafted momos, pizza, and Cream Bell ice cream.',
    highlights:
      'Freshly brewed espresso, cold coffee & house coolers\nWarm indoor cafe seating with relaxed ambience\nFull cafe & snack menu served from early morning till midnight',
    timingOrCapacity: '07:00 AM – 12:00 AM · Cafe Lounge',
    priceNote: 'All-Day Cafe & Snacks',
    imageUrl: IMAGES.cafe,
    isFeatured: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    title: 'Astra Bar & Evening Hangout Courtyard',
    nepaliSubtitle: 'एस्ट्रा बार र साँझको भेटघाट',
    categoryLabel: 'Evening Dining',
    description:
      'Unwind after work or celebrate the weekend in our open-air Astra Bar courtyard with smoky clay-oven tandoori platters, sizzling Chicken & Mutton Tass, Mustang Aloo, mocktails, and chilled beverages.',
    highlights:
      'Clay-oven tandoori kebabs, sadheko & bar bites\nRefreshing mocktails, cold brews & beverage selection\nLively evening atmosphere right at Buddha Chowk',
    timingOrCapacity: 'Evening Hours · Outdoor Courtyard',
    priceNote: 'Starters from Rs. 220',
    imageUrl: IMAGES.tandoori,
    isFeatured: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    title: 'Birthday Parties, Celebrations & Private Tables',
    nepaliSubtitle: 'जन्मदिन र विशेष उत्सव बुकिङ',
    categoryLabel: 'Events & Celebrations',
    description:
      'Host intimate birthdays, anniversaries, farewell dinners, and family reunions with dedicated group seating, customized starter platters, celebration cakes, and attentive table service.',
    highlights:
      'Reserved group tables for 8 to 40 guests\nCustom multi-course Thakali or cafe snack menus\nDirect coordination via phone & WhatsApp',
    timingOrCapacity: 'Advance Booking Recommended · 8–40 Guests',
    priceNote: 'Tailored Group Menus',
    imageUrl: IMAGES.interior,
    isFeatured: false,
    isActive: true,
    sortOrder: 4,
  },
  {
    title: 'Lumbini Travellers & Corporate Group Dining',
    nepaliSubtitle: 'लुम्बिनी यात्रु तथा संस्थागत भोजन',
    categoryLabel: 'Group Hospitality',
    description:
      'Located conveniently at Buddha Chowk along the gateway to Lumbini and Gautam Buddha International Airport, we welcome tour groups, business travellers, and corporate lunch teams with punctual, warm service.',
    highlights:
      'Pre-ordered group Thakali meals served promptly on arrival\nClean family-friendly restrooms & central Buddha Chowk access\nVAT invoicing available for corporate & travel bookings',
    timingOrCapacity: '07:00 AM – 12:00 AM · Central Location',
    priceNote: '13% VAT Inclusive Bills',
    imageUrl: IMAGES.momo,
    isFeatured: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    title: 'Fresh Takeaway & Bulk Party Parcel Orders',
    nepaliSubtitle: 'टेकअवे र पार्टी प्याक अर्डर',
    categoryLabel: 'Takeaway & Parcels',
    description:
      'Enjoy Bhairahawa Cafe favourites at home or your office. From freshly steamed momo platters and biryani packs to tandoori naan combos and cold drinks, every parcel is packed fresh to order.',
    highlights:
      'Hygienic sealed packaging for hot dishes & curries\nQuick pickup at Buddha Chowk counter\nBulk snack boxes & lunch parcels for offices and events',
    timingOrCapacity: '07:00 AM – 11:30 PM · Counter Pickup',
    priceNote: 'Same Menu NPR Pricing',
    imageUrl: IMAGES.drinksIceCream,
    isFeatured: false,
    isActive: true,
    sortOrder: 6,
  },
];

const INITIAL_HOURS = [
  {
    dayLabel: 'Sunday – Saturday (Daily)',
    cafeHours: '07:00 AM – 12:00 AM (Midnight)',
    thakaliHours: '11:00 AM – 10:00 PM',
    isOpen: true,
    note: 'Open 7 days a week for breakfast coffee, lunch, evening snacks, and family dinner.',
    sortOrder: 1,
  },
];

const INITIAL_TESTIMONIALS = [
  {
    authorName: 'Bhairahawa Cafe & Thakali Guestbook',
    sourceLabel: 'Official Brand Promise · bhwcafe.com',
    rating: 5,
    quote:
      'Atithi Devo Bhava — A harmonious confluence of traditional Thakali flavour, freshly pulled coffee, and warm Rupandehi hospitality.',
    isVerified: true,
    isVisible: true,
  },
];

export async function ensureSeeded() {
  try {
    // Seed default owner admin
    await db
      .insert(admins)
      .values({
        email: 'krishnabhandari0818@gmail.com',
        name: 'Krishna Bhandari',
        role: 'owner',
      })
      .onConflictDoNothing();

    // Seed categories
    const [{ value: catCount }] = await db.select({ value: count() }).from(menuCategories);
    if (catCount === 0) {
      await db.insert(menuCategories).values(INITIAL_CATEGORIES).onConflictDoNothing();
    }

    const categories = await db.select().from(menuCategories);
    const slugToId: Record<string, number> = {};
    for (const c of categories) {
      slugToId[c.slug] = c.id;
    }

    // Seed menu items
    const [{ value: itemCount }] = await db.select({ value: count() }).from(menuItems);
    if (itemCount === 0) {
      const itemsToInsert = INITIAL_ITEMS.filter((item) => slugToId[item.categorySlug]).map(
        (item, idx) => ({
          categoryId: slugToId[item.categorySlug],
          name: item.name,
          nepaliName: item.nepaliName || null,
          description: item.description || null,
          priceNpr: item.priceNpr,
          priceDisplay: item.priceDisplay,
          dietary: item.dietary,
          itemType: item.itemType,
          imageUrl: item.imageUrl,
          isFeatured: item.isFeatured ?? false,
          isAvailable: true,
          isVerifiedOriginal: item.isVerifiedOriginal ?? true,
          sortOrder: idx + 1,
        })
      );
      if (itemsToInsert.length > 0) {
        await db.insert(menuItems).values(itemsToInsert);
      }
    }

    // Seed gallery
    const [{ value: galCount }] = await db.select({ value: count() }).from(galleryImages);
    if (galCount === 0) {
      await db.insert(galleryImages).values(INITIAL_GALLERY);
    }

    // Seed settings
    for (const [key, value] of Object.entries(INITIAL_SETTINGS)) {
      await db
        .insert(restaurantSettings)
        .values({ key, value })
        .onConflictDoNothing();
    }

    // Seed business hours
    const [{ value: hoursCount }] = await db.select({ value: count() }).from(businessHours);
    if (hoursCount === 0) {
      await db.insert(businessHours).values(INITIAL_HOURS);
    }

    // Seed verified guestbook note (no fabricated individual reviews)
    const [{ value: testCount }] = await db.select({ value: count() }).from(testimonials);
    if (testCount === 0) {
      await db.insert(testimonials).values(INITIAL_TESTIMONIALS);
    }

    // Seed restaurant services
    const [{ value: serviceCount }] = await db
      .select({ value: count() })
      .from(restaurantServices);
    if (serviceCount === 0) {
      await db.insert(restaurantServices).values(INITIAL_SERVICES);
    }
  } catch (error) {
    console.error('Seed check error:', error);
    throw new Error('Failed to initialize restaurant data.', { cause: error });
  }
}
