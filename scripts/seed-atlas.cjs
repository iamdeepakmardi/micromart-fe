const { MongoClient, ObjectId } = require('mongodb');
const crypto = require('crypto');
const util = require('util');

const scryptAsync = util.promisify(crypto.scrypt);

async function hashPassword(password) {
  const salt = crypto.randomBytes(8).toString('hex');
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("Error: MONGODB_URI environment variable is not defined.");
  process.exit(1);
}

async function main() {
  console.log("Connecting to MongoDB Atlas...");
  const client = new MongoClient(uri);
  await client.connect();
  console.log("Successfully connected to MongoDB Atlas!");

  const db = client.db('micromart');

  // Collections
  const usersCol = db.collection('users');
  const categoriesCol = db.collection('categories');
  const productsCol = db.collection('products');
  const ticketsCol = db.collection('tickets');
  const ordersCol = db.collection('orders');
  const paymentsCol = db.collection('payments');

  // 1. Seed Users
  console.log("Seeding users...");
  await usersCol.deleteMany({});
  const hashedPassword = await hashPassword('password');

  const adminUser = {
    _id: new ObjectId(),
    email: 'admin@micromart.com',
    username: 'admin',
    firstName: 'Admin',
    lastName: 'User',
    password: hashedPassword,
    isAdmin: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const customerUser = {
    _id: new ObjectId(),
    email: 'customer@micromart.com',
    username: 'customer1',
    firstName: 'Demo',
    lastName: 'Customer',
    password: hashedPassword,
    isAdmin: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  await usersCol.insertMany([adminUser, customerUser]);
  console.log(`Created 2 users: admin (ID: ${adminUser._id}) and customer1 (ID: ${customerUser._id})`);

  // 2. Seed Categories
  console.log("Seeding categories...");
  await categoriesCol.deleteMany({});

  const electronicsCat = {
    _id: new ObjectId(),
    name: 'Electronics',
    description: 'Gadgets, hardware, audio, and devices'
  };

  const clothingCat = {
    _id: new ObjectId(),
    name: 'Clothing',
    description: 'Raw aesthetics, heavy cotton apparel, streetwear'
  };

  const homeCat = {
    _id: new ObjectId(),
    name: 'Home & Kitchen',
    description: 'Brutalist architecture, decor, and coffee gear'
  };

  const accessoriesCat = {
    _id: new ObjectId(),
    name: 'Accessories',
    description: 'Everyday carry, mechanical keyboards, bags'
  };

  await categoriesCol.insertMany([electronicsCat, clothingCat, homeCat, accessoriesCat]);
  console.log(`Created 4 categories`);

  // 3. Seed Products and Tickets
  console.log("Seeding products & tickets...");
  await productsCol.deleteMany({});
  await ticketsCol.deleteMany({});

  const productsData = [
    {
      name: 'Smartphone X (5G Neo)',
      price: 999,
      inventory: 42,
      description: 'Flagship smartphone crafted with stainless steel edges, a 120Hz OLED display, and all-day battery life.',
      category: electronicsCat._id,
      images: [
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Laptop Pro M-Series 16"',
      price: 1999,
      inventory: 18,
      description: 'Precision aluminum laptop built for creators, studio workflows, and fast everyday multitasking.',
      category: electronicsCat._id,
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Heavyweight Cotton Tee [Boxy]',
      price: 35,
      inventory: 150,
      description: '300 GSM combed organic cotton with a reinforced ribbed collar and relaxed drop-shoulder fit.',
      category: clothingCat._id,
      images: [
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Precision Drip Coffee Maker',
      price: 89,
      inventory: 24,
      description: 'Matte black programmable coffee brewer with thermal carafe maintaining 93°C for balanced extraction.',
      category: homeCat._id,
      images: [
        'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Analog Mechanical Keyboard 75%',
      price: 160,
      inventory: 35,
      description: 'Gasket-mounted hot-swappable switches with double-shot PBT keycaps and CNC rotary volume knob.',
      category: accessoriesCat._id,
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Architectural Concrete Planter',
      price: 45,
      inventory: 60,
      description: 'Hand-cast concrete planter and desk organizer finished with a protective natural cork base.',
      category: homeCat._id,
      images: [
        'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1516054575922-f0b8eeadec1a?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Active Noise Canceling Studio Headphones',
      price: 299,
      inventory: 15,
      description: 'Custom 45mm drivers, 38-hour battery life, and plush memory foam cushions for immersive listening.',
      category: electronicsCat._id,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Ballistic Cordura Tech Daypack',
      price: 120,
      inventory: 40,
      description: 'Water-resistant 1000D Cordura backpack with magnetic buckles and padded 16-inch laptop sleeve.',
      category: accessoriesCat._id,
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: '4K Ultra-Sharp USB-C Monitor 27"',
      price: 549,
      inventory: 22,
      description: 'Factory-calibrated IPS display with 99% DCI-P3 color accuracy, 90W USB-C charging, and slim stand.',
      category: electronicsCat._id,
      images: [
        'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Minimalist Smart Watch Series 4',
      price: 249,
      inventory: 30,
      description: 'Sapphire glass display, 7-day battery life, built-in GPS, and breathable sport strap.',
      category: electronicsCat._id,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'French Terry Oversized Hoodie',
      price: 85,
      inventory: 48,
      description: '480 GSM loop-back French terry cotton with a double-lined hood and garment-dyed matte finish.',
      category: clothingCat._id,
      images: [
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Ripstop Weatherproof Utility Jacket',
      price: 165,
      inventory: 19,
      description: 'Water-repellent nylon ripstop shell with concealed storm pockets and two-way front zipper.',
      category: clothingCat._id,
      images: [
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Relaxed Selvedge Denim Jeans',
      price: 115,
      inventory: 32,
      description: '13.5oz raw indigo selvedge denim tailored in a modern relaxed-tapered cut with matte hardware.',
      category: clothingCat._id,
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Gooseneck Electric Pour-Over Kettle',
      price: 95,
      inventory: 27,
      description: 'Precision variable-temperature kettle (40°C–100°C) with balanced pour spout and hold timer.',
      category: homeCat._id,
      images: [
        'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Architect Matte LED Desk Lamp',
      price: 110,
      inventory: 8,
      description: 'Stepless warm-to-cool LED dimming with weighted steel base and articulated aluminum arm.',
      category: homeCat._id,
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    },
    {
      name: 'Polarized Acetate Sunglasses',
      price: 135,
      inventory: 25,
      description: 'Hand-finished Italian acetate frames paired with scratch-resistant polarized UV400 lenses.',
      category: accessoriesCat._id,
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
      ],
      version: 0
    }
  ];

  const insertedProducts = [];
  const insertedTickets = [];

  for (const p of productsData) {
    const id = new ObjectId();
    const prodDoc = {
      _id: id,
      ...p,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    insertedProducts.push(prodDoc);

    const ticketDoc = {
      _id: id,
      title: p.name,
      price: p.price,
      version: 0
    };
    insertedTickets.push(ticketDoc);
  }

  await productsCol.insertMany(insertedProducts);
  await ticketsCol.insertMany(insertedTickets);
  console.log(`Created ${insertedProducts.length} products and matching tickets`);

  // 4. Seed an initial completed order for demo history
  await ordersCol.deleteMany({});
  const initialOrder = {
    _id: new ObjectId(),
    userId: adminUser._id.toString(),
    status: 'complete',
    expiresAt: new Date(Date.now() - 3600000),
    ticket: insertedTickets[4]._id, // Analog Mechanical Keyboard
    version: 0,
    createdAt: new Date(Date.now() - 3600000 * 24),
    updatedAt: new Date(Date.now() - 3600000 * 24)
  };
  await ordersCol.insertOne(initialOrder);
  console.log(`Created 1 completed order for admin user`);

  await client.close();
  console.log("Atlas database seeding complete!");
}

main().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
