export const PRODUCTS = [
  {
    id: 'green-apple',
    sku: 'FB-101',
    name: 'Green Apple',
    category: 'fruits',
    categoryLabel: 'Fresh Fruits',
    price: 14.00,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.8,
    reviewsCount: 2,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/green-apple.jpg',
    shortDesc: 'Crisp, orchard-picked Granny Smith apples with a bright tart snap and firm, juicy flesh. Ideal for fresh snacking, green salads, and baking.',
    longDesc: 'Grown in cool coastal orchards without synthetic waxes, our organic Granny Smith green apples are hand-harvested at peak crunch. Each batch is cold-rinsed in mountain spring water and packed in breathable trays to preserve natural acidity and vibrant snap from orchard to table.',
    specs: {
      Origin: 'Yakima Valley Orchards, WA',
      'Harvest Window': 'Picked within 24 hours',
      Certification: 'USDA Certified Organic',
      Storage: 'Refrigerate crisp drawer (2–4 °C)',
      'Shelf Life': 'Up to 14 days chilled',
      'Nutrition (100g)': '52 kcal • 2.4g Fiber • Vitamin C'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Elena Vance', rating: 5, date: '2 days ago', comment: 'Incredibly crisp and tart, no wax coating at all. Arrived chilled and spotless.' },
      { author: 'Marcus Chen', rating: 5, date: '1 week ago', comment: 'Best Granny Smiths for morning juicing and apple tarts.' }
    ]
  },
  {
    id: 'chinese-cabbage',
    sku: 'FB-102',
    name: 'Chinese Cabbage',
    category: 'greens',
    categoryLabel: 'Leafy Greens',
    price: 14.99,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.6,
    reviewsCount: 2,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/chinese-cabbage.jpg',
    shortDesc: 'Tender baby bok choy heads featuring sweet porcelain-white stalks and velvety emerald leaves. Ready for quick stir-fries and steaming.',
    longDesc: 'Cut cleanly at dawn from mineral-rich raised beds, our organic Chinese cabbage (bok choy) balances succulent, crisp stems with mild peppery greens. Triple-washed in cold filtered water so leaves go straight from your fridge into soups, woks, or noodle bowls.',
    specs: {
      Origin: 'Salinas Valley Farms, CA',
      'Harvest Window': 'Dawn-cut daily',
      Certification: 'USDA Certified Organic',
      Storage: 'Crisper bag at 1–3 °C',
      'Shelf Life': '5–7 days fresh',
      'Nutrition (100g)': '13 kcal • Vitamin A, C & K'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Sora Takahashi', rating: 5, date: '3 days ago', comment: 'Super sweet stalks and zero grit on the leaves. Cooked up in two minutes.' },
      { author: 'Priya Nair', rating: 4, date: '6 days ago', comment: 'Very fresh and crunchy, stays crisp in the fridge all week.' }
    ]
  },
  {
    id: 'green-chili',
    sku: 'FB-103',
    name: 'Green Chili Pepper',
    category: 'vegetables',
    categoryLabel: 'Farm Vegetables',
    price: 14.99,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.7,
    reviewsCount: 2,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/green-chili.jpg',
    shortDesc: 'Glossy, thick-walled green capsicum peppers with clean garden aroma and crisp bite. Perfect for stuffing, roasting, and diced sautés.',
    longDesc: 'Sun-ripened in open-air greenhouses, these crisp green bell peppers offer bright grassy sweetness with thick, juicy walls that hold up beautifully on the grill or raw on crudité platters.',
    specs: {
      Origin: 'Central Coast Growers, CA',
      'Harvest Window': 'Same-day cold pack',
      Certification: 'Non-GMO & Organic',
      Storage: 'Vegetable drawer (4–7 °C)',
      'Shelf Life': '8–10 days fresh',
      'Nutrition (100g)': '20 kcal • 80mg Vitamin C'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Daniel Ortiz', rating: 5, date: 'Yesterday', comment: 'Firm, glossy skins and great crunch for fajitas and stuffed peppers.' },
      { author: 'Hannah Kim', rating: 4, date: '5 days ago', comment: 'Consistently large peppers with zero blemishes.' }
    ]
  },
  {
    id: 'indian-orange',
    sku: 'FB-104',
    name: 'Fresh Indian Orange',
    category: 'fruits',
    categoryLabel: 'Fresh Fruits',
    price: 12.00,
    compareAtPrice: 15.00,
    saleLabel: 'Sale 20%',
    rating: 4.9,
    reviewsCount: 3,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/indian-orange.jpg',
    shortDesc: 'Sun-drenched citrus bursting with sweet-tangy juice, thin aromatic peel, and bright vitamin-rich segments.',
    longDesc: 'Picked at full tree-ripeness from sunny citrus groves, our Fresh Indian Oranges deliver vibrant nectar sweetness and high juice yield. Enjoy chilled slices on their own or press a glass of fresh morning juice with zero added sugar.',
    specs: {
      Origin: 'Nagpur & Riverside Citrus Groves',
      'Harvest Window': 'Tree-ripened weekly lot',
      Certification: 'Certified Pesticide-Free',
      Storage: 'Cool counter or fridge (4–8 °C)',
      'Shelf Life': 'Up to 14 days',
      'Nutrition (100g)': '47 kcal • 53mg Vitamin C'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Aarav Mehta', rating: 5, date: '1 day ago', comment: 'Unbelievable sweetness and super juicy! Worth stocking up on the 2 kg pack.' },
      { author: 'Claire Bennett', rating: 5, date: '4 days ago', comment: 'Easy to peel and fragrant right out of the delivery box.' },
      { author: 'Leo Park', rating: 5, date: '1 week ago', comment: 'Sweetest oranges we have bought all season.' }
    ]
  },
  {
    id: 'green-lettuce',
    sku: 'FB-105',
    name: 'Green Lettuce',
    category: 'greens',
    categoryLabel: 'Leafy Greens',
    price: 14.99,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.7,
    reviewsCount: 2,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/green-lettuce.jpg',
    shortDesc: 'Feather-light curly green leaf lettuce with tender ruffled edges and crisp hydration for vibrant salads and wraps.',
    longDesc: 'Hydro-cooled minutes after harvest to lock in crispness, our curly green leaf lettuce brings airy volume and mild buttery flavor to everyday bowls, sandwiches, and garden salads.',
    specs: {
      Origin: 'Sonoma Hydroponic Greens, CA',
      'Harvest Window': 'Picked & chilled within 18h',
      Certification: 'USDA Certified Organic',
      Storage: 'Chilled crisper drawer',
      'Shelf Life': '6–8 days fresh',
      'Nutrition (100g)': '15 kcal • Folate & Vitamin K'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Rachel Green', rating: 5, date: '2 days ago', comment: 'Every leaf was crisp and bright green without a single wilted edge.' },
      { author: 'Samir Patel', rating: 4, date: '1 week ago', comment: 'Great volume per bunch and very clean.' }
    ]
  },
  {
    id: 'sweet-corn',
    sku: 'FB-106',
    name: 'Corn',
    category: 'vegetables',
    categoryLabel: 'Farm Vegetables',
    price: 14.99,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.8,
    reviewsCount: 2,
    harvestedToday: false,
    defaultVariant: '1 kg',
    image: 'assets/images/sweet-corn.jpg',
    shortDesc: 'Plump golden sweet corn ears wrapped in fresh green husks with milky, naturally sweet kernels ready for grilling or boiling.',
    longDesc: 'Harvested early in the morning when kernel sugar levels peak, our sweet corn stays naturally tender and honey-sweet. Grill in the husk for smoky char or shave kernels into chowders and summer salsas.',
    specs: {
      Origin: 'Hudson Valley Farm Co-op, NY',
      'Harvest Window': 'Picked within 36 hours',
      Certification: 'Non-GMO Heritage Seed',
      Storage: 'Keep husks intact in fridge',
      'Shelf Life': '5 days chilled',
      'Nutrition (100g)': '86 kcal • Dietary Fiber & B6'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Noah Brooks', rating: 5, date: '3 days ago', comment: 'Sweet enough to eat right off the cob with a pinch of sea salt.' },
      { author: 'Grace Liu', rating: 5, date: '1 week ago', comment: 'Plump rows all the way to the tip—zero dry spots.' }
    ]
  },
  {
    id: 'red-tomatoes',
    sku: 'FB-107',
    name: 'Organic Vine Tomatoes',
    category: 'vegetables',
    categoryLabel: 'Farm Vegetables',
    price: 11.50,
    compareAtPrice: 14.00,
    saleLabel: 'Sale 18%',
    rating: 4.9,
    reviewsCount: 2,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/red-tomatoes.jpg',
    shortDesc: 'Deep crimson vine-ripened tomatoes bursting with savory-sweet umami and garden aroma—kept on the stem for peak freshness.',
    longDesc: 'Left on the vine until deep ruby red, these organic tomatoes pack intense natural sweetness and balanced acidity for caprese salads, roasted sauces, and sourdough bruschetta.',
    specs: {
      Origin: 'Santa Barbara Greenhouse, CA',
      'Harvest Window': 'Vine-cut within 24 hours',
      Certification: 'USDA Certified Organic',
      Storage: 'Countertop out of direct sun',
      'Shelf Life': '7 days at room temp',
      'Nutrition (100g)': '18 kcal • Lycopene & Potassium'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Olivia Rossi', rating: 5, date: '2 days ago', comment: 'They actually smell like real garden tomatoes! Incredible in pasta sauce.' },
      { author: 'Ethan Cole', rating: 5, date: '6 days ago', comment: 'Firm yet super juicy inside.' }
    ]
  },
  {
    id: 'fresh-broccoli',
    sku: 'FB-108',
    name: 'Fresh Broccoli',
    category: 'greens',
    categoryLabel: 'Leafy Greens',
    price: 13.50,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.7,
    reviewsCount: 1,
    harvestedToday: true,
    defaultVariant: '1 kg',
    image: 'assets/images/fresh-broccoli.jpg',
    shortDesc: 'Tight, deep-green organic broccoli crowns with tender crisp florets and sweet, nutrient-dense stalks.',
    longDesc: 'Grown in cool coastal fog belts for tight beaded crowns and tender stems, our fresh broccoli roasts with caramelized edges and steams to vibrant emerald green in minutes.',
    specs: {
      Origin: 'Monterey Coastal Farms, CA',
      'Harvest Window': 'Ice-chilled at harvest',
      Certification: 'USDA Certified Organic',
      Storage: 'Perforated bag in crisper',
      'Shelf Life': '7–9 days chilled',
      'Nutrition (100g)': '34 kcal • 89mg Vitamin C'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Lucas Meyer', rating: 5, date: '4 days ago', comment: 'Tight florets and crisp stems, roasted beautifully with olive oil.' }
    ]
  },
  {
    id: 'organic-cauliflower',
    sku: 'FB-109',
    name: 'Organic Cauliflower',
    category: 'vegetables',
    categoryLabel: 'Farm Vegetables',
    price: 13.00,
    compareAtPrice: null,
    saleLabel: null,
    rating: 4.8,
    reviewsCount: 1,
    harvestedToday: false,
    defaultVariant: '1 kg',
    image: 'assets/images/organic-cauliflower.jpg',
    shortDesc: 'Snow-white organic cauliflower heads cradled in crisp outer leaves—nutty, tender, and versatile for roasting or rice.',
    longDesc: 'Hand-wrapped in its own outer leaves during growth to keep curds creamy white and tender, our organic cauliflower brings subtle sweetness to spiced roasts, velvety soups, and low-carb bowls.',
    specs: {
      Origin: 'Ventura Organic Co-op, CA',
      'Harvest Window': 'Harvested within 48 hours',
      Certification: 'USDA Certified Organic',
      Storage: 'Refrigerate stem-down',
      'Shelf Life': '8–10 days chilled',
      'Nutrition (100g)': '25 kcal • Vitamin C & B6'
    },
    variants: [
      { label: '500g', multiplier: 0.55 },
      { label: '1 kg', multiplier: 1.0 },
      { label: '2 kg', multiplier: 1.85 }
    ],
    reviews: [
      { author: 'Maya Lin', rating: 5, date: '5 days ago', comment: 'Clean white curds and zero dark spots. Fantastic roasted with turmeric.' }
    ]
  }
];

export const COUPONS = {
  FRESH10: { type: 'percent', value: 10, label: '10% off order' },
  ORGANIC20: { type: 'flat', value: 5, label: '$5.00 off order' }
};

export const INITIAL_CART = [
  { productId: 'indian-orange', variant: '1 kg', quantity: 1 },
  { productId: 'green-apple', variant: '1 kg', quantity: 1 }
];

export const INFO_PAGES = {
  about: {
    title: 'About Freshbazar',
    subtitle: 'Connecting local organic growers directly with neighborhood kitchens in under 24 hours.',
    cards: [
      {
        heading: 'Direct Farm Partnerships',
        body: 'We partner with 42 certified organic family orchards and hydroponic greenhouses across California, Washington, and New York.'
      },
      {
        heading: '24-Hour Cold Chain',
        body: 'Produce is hydro-cooled right in the field and delivered in insulated chilled totes so greens stay crisp and fruits stay aromatic.'
      },
      {
        heading: 'Zero Plastic Trays',
        body: 'All Freshbazar deliveries pack in compostable pulp punnets and reusable chilled crates collected on your next order.'
      }
    ]
  },
  blog: {
    title: 'Freshbazar Harvest Journal',
    subtitle: 'Seasonal cooking notes, farm dispatches, and produce storage tips from our growers.',
    cards: [
      {
        heading: 'Spring Citrus Peak: Choosing Sweet Indian Oranges',
        body: 'Look for heavy fruit with thin, fragrant skins. Store on a cool counter for 3 days or refrigerate up to two weeks for bright morning juice.'
      },
      {
        heading: '3-Minute Charred Bok Choy & Garlic Drizzle',
        body: 'Halve crisp Chinese cabbage lengthwise, sear cut-side down in toasted sesame oil for 90 seconds, and finish with ginger tamari glaze.'
      },
      {
        heading: 'How to Keep Leafy Greens Crisp All Week',
        body: 'Wrap washed curly green lettuce loosely in a damp cotton towel inside your crisper drawer to retain hydration without bruising.'
      }
    ]
  },
  contact: {
    title: 'Contact Freshbazar Support',
    subtitle: 'Questions about today’s harvest, wholesale boxes, or delivery windows? Reach our regional hubs anytime.',
    cards: [
      {
        heading: 'Customer Care Concierge',
        body: 'Email: hello@freshbazar.market • Phone: (800) 555-0194 • Daily 7:00 AM – 9:00 PM local time.'
      },
      {
        heading: 'Wholesale & Chef Boxes',
        body: 'Restaurants and neighborhood cafes can schedule recurring dawn crate drops with custom pack weights.'
      },
      {
        heading: 'Freshness Guarantee',
        body: 'If any fruit or vegetable arrives less than crisp, report it within 48 hours for an instant replacement credit.'
      }
    ]
  }
};
