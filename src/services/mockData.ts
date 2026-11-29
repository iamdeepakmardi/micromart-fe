import { Category, Product, User, Order, OrderStatus } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Electronics', description: 'Smartphones, laptops, audio, and displays' },
  { id: 'cat-2', name: 'Clothing', description: 'Heavyweight cotton essentials and technical outerwear' },
  { id: 'cat-3', name: 'Home & Kitchen', description: 'Coffee gear, lighting, and modern desk objects' },
  { id: 'cat-4', name: 'Accessories', description: 'Everyday carry, mechanical keyboards, and eyewear' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Smartphone X (5G Neo)',
    price: 999,
    inventory: 42,
    description: 'Flagship smartphone crafted with stainless steel edges, a 120Hz OLED display, and all-day battery life.',
    category: 'cat-1',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-2',
    name: 'Laptop Pro M-Series 16"',
    price: 1999,
    inventory: 18,
    description: 'Precision aluminum laptop built for creators, studio workflows, and fast everyday multitasking.',
    category: 'cat-1',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-3',
    name: 'Heavyweight Cotton Tee [Boxy]',
    price: 35,
    inventory: 150,
    description: '300 GSM combed organic cotton with a reinforced ribbed collar and relaxed drop-shoulder fit.',
    category: 'cat-2',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-4',
    name: 'Precision Drip Coffee Maker',
    price: 89,
    inventory: 24,
    description: 'Matte black programmable coffee brewer with thermal carafe maintaining 93°C for balanced extraction.',
    category: 'cat-3',
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-5',
    name: 'Analog Mechanical Keyboard 75%',
    price: 160,
    inventory: 35,
    description: 'Gasket-mounted hot-swappable switches with double-shot PBT keycaps and CNC rotary volume knob.',
    category: 'cat-4',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-6',
    name: 'Architectural Concrete Planter',
    price: 45,
    inventory: 60,
    description: 'Hand-cast concrete planter and desk organizer finished with a protective natural cork base.',
    category: 'cat-3',
    images: [
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1516054575922-f0b8eeadec1a?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-7',
    name: 'Active Noise Canceling Studio Headphones',
    price: 299,
    inventory: 15,
    description: 'Custom 45mm drivers, 38-hour battery life, and plush memory foam cushions for immersive listening.',
    category: 'cat-1',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-8',
    name: 'Ballistic Cordura Tech Daypack',
    price: 120,
    inventory: 40,
    description: 'Water-resistant 1000D Cordura backpack with magnetic buckles and padded 16-inch laptop sleeve.',
    category: 'cat-4',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-9',
    name: '4K Ultra-Sharp USB-C Monitor 27"',
    price: 549,
    inventory: 22,
    description: 'Factory-calibrated IPS display with 99% DCI-P3 color accuracy, 90W USB-C charging, and slim stand.',
    category: 'cat-1',
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-10',
    name: 'Minimalist Smart Watch Series 4',
    price: 249,
    inventory: 30,
    description: 'Sapphire glass display, 7-day battery life, built-in GPS, and breathable sport strap.',
    category: 'cat-1',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-11',
    name: 'French Terry Oversized Hoodie',
    price: 85,
    inventory: 48,
    description: '480 GSM loop-back French terry cotton with a double-lined hood and garment-dyed matte finish.',
    category: 'cat-2',
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-12',
    name: 'Ripstop Weatherproof Utility Jacket',
    price: 165,
    inventory: 19,
    description: 'Water-repellent nylon ripstop shell with concealed storm pockets and two-way front zipper.',
    category: 'cat-2',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-13',
    name: 'Relaxed Selvedge Denim Jeans',
    price: 115,
    inventory: 32,
    description: '13.5oz raw indigo selvedge denim tailored in a modern relaxed-tapered cut with matte hardware.',
    category: 'cat-2',
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-14',
    name: 'Gooseneck Electric Pour-Over Kettle',
    price: 95,
    inventory: 27,
    description: 'Precision variable-temperature kettle (40°C–100°C) with balanced pour spout and hold timer.',
    category: 'cat-3',
    images: [
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-15',
    name: 'Architect Matte LED Desk Lamp',
    price: 110,
    inventory: 8,
    description: 'Stepless warm-to-cool LED dimming with weighted steel base and articulated aluminum arm.',
    category: 'cat-3',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod-16',
    name: 'Polarized Acetate Sunglasses',
    price: 135,
    inventory: 25,
    description: 'Hand-finished Italian acetate frames paired with scratch-resistant polarized UV400 lenses.',
    category: 'cat-4',
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
    ]
  }
];

export const INITIAL_USER: User = {
  id: 'usr-admin-1',
  email: 'admin@micromart.com',
  username: 'admin',
  firstName: 'Admin',
  lastName: 'User',
  isAdmin: true,
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-demo-99',
    userId: 'usr-admin-1',
    status: OrderStatus.Complete,
    expiresAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    ticket: {
      id: 'prod-5',
      name: 'Analog Mechanical Keyboard 75%',
      price: 160
    }
  }
];
