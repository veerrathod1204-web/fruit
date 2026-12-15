import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-tomato-hybrid',
    name: 'Fresh Hybrid Tomato',
    hindiName: 'लाल टमाटर',
    category: 'vegetables',
    description: 'Plump, ripe, farm-fresh hybrid tomatoes sourced directly from local polyhouses. Great for gravies, curries, and fresh salads.',
    image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 120,
    isPopular: true,
    isOrganic: true,
    rating: 4.8,
    reviewCount: 342,
    origin: 'Nashik Direct Polyhouse',
    harvestTime: 'Today, 5:00 AM',
    allowedUnitTypes: ['kg', 'g'],
    defaultUnit: 'kg',
    unitOptions: [
      { label: '500 g', unit: 'g', multiplier: 0.5, price: 22, mrp: 28 },
      { label: '1 kg', unit: 'kg', multiplier: 1, price: 40, mrp: 55 },
      { label: '2 kg Value Pack', unit: 'kg', multiplier: 2, price: 76, mrp: 110 }
    ],
    nutrition: {
      calories: '18 kcal / 100g',
      vitamins: 'Rich in Vitamin C, Lycopene & K',
      shelfLife: '4-5 days refrigerated'
    }
  },
  {
    id: 'prod-potato-fresh',
    name: 'Fresh Farm Potatoes (Aloo)',
    hindiName: 'नया आलू',
    category: 'vegetables',
    description: 'Firm, clean, medium-sized new season potatoes with thin skin. Ideal for roasting, frying, boiling, and daily subzis.',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 250,
    isPopular: true,
    rating: 4.9,
    reviewCount: 512,
    origin: 'Agra Farm Fresh',
    harvestTime: 'Yesterday Afternoon',
    allowedUnitTypes: ['kg', 'g'],
    defaultUnit: 'kg',
    unitOptions: [
      { label: '1 kg', unit: 'kg', multiplier: 1, price: 34, mrp: 45 },
      { label: '2 kg Saver Bag', unit: 'kg', multiplier: 2, price: 65, mrp: 90 },
      { label: '5 kg Family Sack', unit: 'kg', multiplier: 5, price: 155, mrp: 225 }
    ],
    nutrition: {
      calories: '77 kcal / 100g',
      vitamins: 'Complex Carbohydrates & Potassium',
      shelfLife: '10-15 days in cool dry place'
    }
  },
  {
    id: 'prod-onion-red',
    name: 'Premium Red Onion (Nashik Pyaz)',
    hindiName: 'नासिक लाल प्याज',
    category: 'vegetables',
    description: 'Crisp, pungent, well-dried Nashik red onions with multiple layers. The staple base for delicious Indian home cooking.',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 200,
    isPopular: true,
    rating: 4.7,
    reviewCount: 420,
    origin: 'Nashik APMC Mandi',
    harvestTime: 'Harvested this week',
    allowedUnitTypes: ['kg', 'g'],
    defaultUnit: 'kg',
    unitOptions: [
      { label: '1 kg', unit: 'kg', multiplier: 1, price: 38, mrp: 50 },
      { label: '2 kg Pack', unit: 'kg', multiplier: 2, price: 72, mrp: 100 },
      { label: '5 kg Bag', unit: 'kg', multiplier: 5, price: 175, mrp: 250 }
    ],
    nutrition: {
      calories: '40 kcal / 100g',
      vitamins: 'Rich in Quercetin & Antioxidants',
      shelfLife: '2-3 weeks in ventilated basket'
    }
  },
  {
    id: 'prod-palak-leafy',
    name: 'Hydroponic Tender Spinach (Palak)',
    hindiName: 'हरी पालक',
    category: 'leafy',
    description: 'Crispy, washed, pesticide-free green spinach leaves. No yellowing, root-trimmed, ready to chop for palak paneer or smoothies.',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 45,
    isPopular: true,
    isOrganic: true,
    isSeasonal: true,
    rating: 4.9,
    reviewCount: 289,
    origin: 'Hydroponic Farm, Pune',
    harvestTime: 'Today, 4:30 AM',
    allowedUnitTypes: ['bunch', 'g'],
    defaultUnit: 'bunch',
    unitOptions: [
      { label: '1 Bunch (~250g)', unit: 'bunch', multiplier: 1, price: 20, mrp: 30 },
      { label: '2 Bunches (~500g)', unit: 'bunch', multiplier: 2, price: 38, mrp: 60 },
      { label: '3 Bunches Family (~750g)', unit: 'bunch', multiplier: 3, price: 54, mrp: 90 }
    ],
    nutrition: {
      calories: '23 kcal / 100g',
      vitamins: 'Iron, Folate & Vitamin A',
      shelfLife: '2-3 days in crisper drawer'
    }
  },
  {
    id: 'prod-coriander-fresh',
    name: 'Fresh Coriander (Dhaniya Patta)',
    hindiName: 'हरा धनिया',
    category: 'herbs',
    description: 'Intensely fragrant fresh coriander leaves with tender stems. Cleaned roots, crisp green aroma to elevate every dish.',
    image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 60,
    rating: 4.8,
    reviewCount: 198,
    origin: 'Local Mandi Harvest',
    harvestTime: 'Today, 5:30 AM',
    allowedUnitTypes: ['bunch', 'g'],
    defaultUnit: 'bunch',
    unitOptions: [
      { label: '1 Bunch (~100g)', unit: 'bunch', multiplier: 1, price: 12, mrp: 18 },
      { label: '2 Bunches (~200g)', unit: 'bunch', multiplier: 2, price: 22, mrp: 36 }
    ],
    nutrition: {
      calories: '23 kcal / 100g',
      vitamins: 'Rich in Vitamin C, K & Fiber',
      shelfLife: '3-4 days wrapped in paper towel'
    }
  },
  {
    id: 'prod-mint-pudina',
    name: 'Aromatic Fresh Mint (Pudina)',
    hindiName: 'ताज़ा पुदीना',
    category: 'herbs',
    description: 'Freshly plucked cooling mint leaves. Perfect for zesty chutneys, detox waters, raitas, and refreshing mocktails.',
    image: 'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 35,
    rating: 4.7,
    reviewCount: 145,
    origin: 'Polyhouse Pune',
    harvestTime: 'Today, 6:00 AM',
    allowedUnitTypes: ['bunch'],
    defaultUnit: 'bunch',
    unitOptions: [
      { label: '1 Bunch (~100g)', unit: 'bunch', multiplier: 1, price: 15, mrp: 25 },
      { label: '2 Bunches Pack', unit: 'bunch', multiplier: 2, price: 28, mrp: 50 }
    ],
    nutrition: {
      calories: '44 kcal / 100g',
      vitamins: 'Menthol, Vitamin A & Iron',
      shelfLife: '4-5 days refrigerated'
    }
  },
  {
    id: 'prod-cauliflower-fresh',
    name: 'Snow White Cauliflower (Gobhi)',
    hindiName: 'फूल गोभी',
    category: 'vegetables',
    description: 'Compact, snow-white florets shielded by crisp green protective leaves. Chemical-free and worm-checked with clean stems.',
    image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 50,
    rating: 4.6,
    reviewCount: 167,
    origin: 'Himachal Cool Valleys',
    harvestTime: 'Yesterday Morning',
    allowedUnitTypes: ['pc'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '1 Piece (~500g-650g)', unit: 'pc', multiplier: 1, price: 32, mrp: 45 },
      { label: '2 Pieces Pack', unit: 'pc', multiplier: 2, price: 60, mrp: 90 }
    ],
    nutrition: {
      calories: '25 kcal / 100g',
      vitamins: 'High in Fiber, Choline & Vitamin C',
      shelfLife: '5-7 days refrigerated'
    }
  },
  {
    id: 'prod-bhindi-ladyfinger',
    name: 'Tender Lady Finger (Bhindi)',
    hindiName: 'ताज़ी हरी भिंडी',
    category: 'vegetables',
    description: 'Extra tender, slender dark green lady fingers. Snaps crisply at tip without toughness or seeds, washed and sorted.',
    image: 'https://images.unsplash.com/photo-1525607551316-4a8e16d1f9ba?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 70,
    isPopular: true,
    rating: 4.8,
    reviewCount: 230,
    origin: 'Karnal Organic Farms',
    harvestTime: 'Today, 5:15 AM',
    allowedUnitTypes: ['g', 'kg'],
    defaultUnit: 'g',
    unitOptions: [
      { label: '250 g', unit: 'g', multiplier: 0.25, price: 16, mrp: 24 },
      { label: '500 g', unit: 'g', multiplier: 0.5, price: 30, mrp: 45 },
      { label: '1 kg Family Pack', unit: 'kg', multiplier: 1, price: 58, mrp: 85 }
    ],
    nutrition: {
      calories: '33 kcal / 100g',
      vitamins: 'Folate, Fiber & Vitamin K',
      shelfLife: '3-4 days in paper bag'
    }
  },
  {
    id: 'prod-apple-shimla',
    name: 'Royal Delicious Apple (Shimla)',
    hindiName: 'शिमला सेब',
    category: 'fruits',
    description: 'Crisp, sweet, handpicked natural red apples with natural sheen and juicy crunch. No wax coating, 100% natural orchard harvest.',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 90,
    isPopular: true,
    rating: 4.9,
    reviewCount: 380,
    origin: 'Kinnaur Orchards, Himachal',
    harvestTime: 'Fresh Orchard Batch',
    allowedUnitTypes: ['kg', 'pc'],
    defaultUnit: 'kg',
    unitOptions: [
      { label: '4 Pieces (~500g)', unit: 'pc', multiplier: 0.5, price: 95, mrp: 130 },
      { label: '1 kg (~7-8 Apples)', unit: 'kg', multiplier: 1, price: 180, mrp: 240 },
      { label: '2 kg Box', unit: 'kg', multiplier: 2, price: 345, mrp: 480 }
    ],
    nutrition: {
      calories: '52 kcal / 100g',
      vitamins: 'Pectin Fiber, Vitamin C & Flavonoids',
      shelfLife: '7-10 days refrigerated'
    }
  },
  {
    id: 'prod-banana-robusta',
    name: 'Fresh Robusta Bananas (Kela)',
    hindiName: 'मीठा केला',
    category: 'fruits',
    description: 'Naturally ripened sweet robusta bananas. Perfect golden hue with zero carbide ripening chemicals, rich in instant energy.',
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 140,
    isPopular: true,
    rating: 4.8,
    reviewCount: 310,
    origin: 'Jalgaon Banana Belts',
    harvestTime: 'Ripened Naturally',
    allowedUnitTypes: ['pc'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '6 Pieces (Half Dozen)', unit: 'pc', multiplier: 1, price: 35, mrp: 45 },
      { label: '12 Pieces (1 Dozen)', unit: 'pc', multiplier: 2, price: 65, mrp: 85 }
    ],
    nutrition: {
      calories: '89 kcal / 100g',
      vitamins: 'Potassium, Vitamin B6 & Dietary Fiber',
      shelfLife: '3-5 days at room temperature'
    }
  },
  {
    id: 'prod-pomegranate-kandhari',
    name: 'Kandhari Anar (Pomegranate)',
    hindiName: 'कंधारी अनार',
    category: 'fruits',
    description: 'Deep ruby-red arils bursting with sweet-tart juice. Great for immunity boost, fresh juice, and garnishing fruit bowls.',
    image: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 65,
    isOrganic: true,
    rating: 4.9,
    reviewCount: 215,
    origin: 'Solapur Bhagwa Orchards',
    harvestTime: 'Harvested 2 days ago',
    allowedUnitTypes: ['kg', 'pc'],
    defaultUnit: 'kg',
    unitOptions: [
      { label: '2 Large Pieces (~500g)', unit: 'pc', multiplier: 0.5, price: 90, mrp: 125 },
      { label: '1 kg (~4-5 Pieces)', unit: 'kg', multiplier: 1, price: 170, mrp: 230 }
    ],
    nutrition: {
      calories: '83 kcal / 100g',
      vitamins: 'Punicalagins, Vitamin C & K',
      shelfLife: '7-12 days refrigerated'
    }
  },
  {
    id: 'prod-broccoli-exotic',
    name: 'Fresh Exotic Broccoli',
    hindiName: 'ब्रोकोली',
    category: 'exotic',
    description: 'Dense, dark-green nutrient-rich broccoli heads with crisp stalk. Super fresh, washed, and packed in breathable film.',
    image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 30,
    isOrganic: true,
    rating: 4.7,
    reviewCount: 184,
    origin: 'Ooty High-Altitude Farm',
    harvestTime: 'Harvested yesterday',
    allowedUnitTypes: ['pc', 'g'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '1 Head (~350g-450g)', unit: 'pc', multiplier: 1, price: 65, mrp: 90 },
      { label: '2 Heads Value Pack', unit: 'pc', multiplier: 2, price: 120, mrp: 175 }
    ],
    nutrition: {
      calories: '34 kcal / 100g',
      vitamins: 'Sulforaphane, Vitamin C & Fiber',
      shelfLife: '5-6 days refrigerated'
    }
  },
  {
    id: 'prod-bell-pepper-trio',
    name: 'Tri-Color Bell Peppers (Shimla Mirch)',
    hindiName: 'रंगीन शिमला मिर्च',
    category: 'exotic',
    description: 'Vibrant trio of red, yellow, and green bell peppers. Sweet, crunch-packed and vibrant for pastas, fajitas, and stir fry.',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 40,
    isPopular: true,
    rating: 4.8,
    reviewCount: 176,
    origin: 'Hydroponic Polyhouse',
    harvestTime: 'Harvested yesterday morning',
    allowedUnitTypes: ['pc', 'g'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '3 Pieces (Red + Yellow + Green)', unit: 'pc', multiplier: 1, price: 85, mrp: 120 },
      { label: '6 Pieces Twin Set', unit: 'pc', multiplier: 2, price: 160, mrp: 235 }
    ],
    nutrition: {
      calories: '31 kcal / 100g',
      vitamins: 'Vitamins A & C, Beta-carotene',
      shelfLife: '6-8 days in crisper'
    }
  },
  {
    id: 'prod-combo-kitchen-essentials',
    name: 'Weekly Kitchen Staples Basket',
    hindiName: 'किचन स्टेपल बास्केट',
    category: 'combos',
    description: 'Curated daily essentials bundle: 2kg Potatoes + 2kg Onions + 1kg Hybrid Tomatoes + 200g Fresh Ginger & Garlic.',
    image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 25,
    isPopular: true,
    rating: 5.0,
    reviewCount: 480,
    origin: 'Hand-picked Fresh Daily',
    harvestTime: 'Packed Today Morning',
    allowedUnitTypes: ['pc'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '1 Full Kitchen Basket (~5.4 kg)', unit: 'pc', multiplier: 1, price: 219, mrp: 310 }
    ],
    nutrition: {
      calories: 'Balanced Weekly Diet',
      vitamins: 'Comprehensive vitamins & minerals',
      shelfLife: 'Weekly replenishment pack'
    }
  },
  {
    id: 'prod-combo-detox-greens',
    name: 'Morning Detox Green Smoothie Combo',
    hindiName: 'ग्रीन डिटॉक्स कॉम्बो',
    category: 'combos',
    description: 'Refreshing wellness box: 2 Bunches Spinach + 1 Cucumber + 2 Lemons + 1 Mint bunch + 1 Ginger knob + Green Apple.',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 20,
    isOrganic: true,
    rating: 4.9,
    reviewCount: 134,
    origin: 'Clean Hydroponic Partner Farms',
    harvestTime: 'Packed Today, 6:00 AM',
    allowedUnitTypes: ['pc'],
    defaultUnit: 'pc',
    unitOptions: [
      { label: '1 Detox Kit (Serves 4)', unit: 'pc', multiplier: 1, price: 149, mrp: 210 }
    ],
    nutrition: {
      calories: 'Low Calorie & Cleansing',
      vitamins: 'Chlorophyll, Vitamin C, Alkaline balance',
      shelfLife: 'Use within 3-4 days'
    }
  },
  {
    id: 'prod-ginger-garlic-combo',
    name: 'Fresh Adrak & Lehsun Combo',
    hindiName: 'अदरक और लहसुन',
    category: 'herbs',
    description: 'Spicy aromatic old ginger with low moisture plus clean papery white mountain garlic bulbs. Essential flavor booster.',
    image: 'https://images.unsplash.com/photo-1598030304671-5aa1d6f21128?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    stockQuantity: 60,
    rating: 4.8,
    reviewCount: 220,
    origin: 'Shimla & Madhya Pradesh',
    harvestTime: 'Curated Batch',
    allowedUnitTypes: ['g'],
    defaultUnit: 'g',
    unitOptions: [
      { label: '250g (125g Adrak + 125g Lehsun)', unit: 'g', multiplier: 0.25, price: 45, mrp: 65 },
      { label: '500g (250g Adrak + 250g Lehsun)', unit: 'g', multiplier: 0.5, price: 85, mrp: 125 }
    ],
    nutrition: {
      calories: '70 kcal / 100g',
      vitamins: 'Allicin, Gingerol & Anti-inflammatory',
      shelfLife: '2-3 weeks at dry room temp'
    }
  }
];

export const SAMPLE_COUPONS = [
  {
    code: 'NITINFRESH',
    discountType: 'percentage' as const,
    discountValue: 20,
    minOrder: 199,
    maxDiscount: 100,
    description: 'Get 20% OFF on all fresh fruits & veggies above ₹199'
  },
  {
    code: 'FIRST50',
    discountType: 'fixed' as const,
    discountValue: 50,
    minOrder: 249,
    description: 'Flat ₹50 OFF on your first grocery delivery'
  },
  {
    code: 'SUPERGREEN',
    discountType: 'percentage' as const,
    discountValue: 15,
    minOrder: 350,
    maxDiscount: 75,
    description: '15% savings on weekly farm harvest orders'
  }
];
