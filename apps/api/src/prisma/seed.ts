import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Cafe Database ---');

  // 1. Business Settings
  await prisma.businessSetting.upsert({
    where: { id: 'default-settings' },
    update: {},
    create: {
      id: 'default-settings',
      cafeName: "L'Artisan 3D Atelier Cafe",
      slogan: 'Artisanal Roasts, Immersive Experiences',
      address: '104 Heritage Quarter, Arts District',
      phone: '+91 98765 43210',
      email: 'hello@artisan3dcafe.com',
      currencySymbol: '₹',
      taxRatePercent: 5.0,
      maxCapacityPerSlot: 24,
      openingTime: '08:00',
      closingTime: '22:00',
      slotDurationMinutes: 60,
      isOnlineOrderingOpen: true,
    },
  });

  // 2. Users (Admin and Staff)
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('Admin@123456', salt);
  const staffPasswordHash = await bcrypt.hash('Staff@123456', salt);

  await prisma.user.upsert({
    where: { email: 'admin@artisan3dcafe.com' },
    update: {},
    create: {
      email: 'admin@artisan3dcafe.com',
      passwordHash: adminPasswordHash,
      fullName: 'Master Roaster & Owner',
      phone: '+91 98765 43211',
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'staff@artisan3dcafe.com' },
    update: {},
    create: {
      email: 'staff@artisan3dcafe.com',
      passwordHash: staffPasswordHash,
      fullName: 'Head Barista',
      phone: '+91 98765 43212',
      role: UserRole.STAFF,
    },
  });

  // 3. Categories
  const catEspresso = await prisma.category.upsert({
    where: { slug: 'espresso-hot' },
    update: {},
    create: {
      name: 'Espresso & Hot Brews',
      slug: 'espresso-hot',
      description: 'Hand-pulled espresso shots, silky steamed microfoam, and single-origin brews.',
      displayOrder: 1,
    },
  });

  const catCold = await prisma.category.upsert({
    where: { slug: 'cold-brews' },
    update: {},
    create: {
      name: 'Cold Brews & Iced Specialties',
      slug: 'cold-brews',
      description: 'Slow-steeped 18-hour cold extractions, nitro infusions, and chilled artisan lattes.',
      displayOrder: 2,
    },
  });

  const catPastries = await prisma.category.upsert({
    where: { slug: 'pastries' },
    update: {},
    create: {
      name: 'Artisanal Bakery & Pastries',
      slug: 'pastries',
      description: 'Freshly baked laminated viennoiserie, sourdough croissants, and gourmet tarts.',
      displayOrder: 3,
    },
  });

  // 4. Products & Modifiers
  // Product 1: Velvet Flat White
  const flatWhite = await prisma.product.upsert({
    where: { slug: 'velvet-flat-white' },
    update: {},
    create: {
      categoryId: catEspresso.id,
      name: 'Velvet Flat White',
      slug: 'velvet-flat-white',
      description: 'Double ristretto shot with glossy, velvety whole milk micro-foam creating a rich, creamy profile.',
      basePrice: 260,
      imageUrl: '/images/products/flat-white.jpg',
      model3dUrl: '/models/coffee-cup.glb',
      isAvailable: true,
      isFeatured: true,
      dietaryTags: JSON.stringify(['Contains Dairy', 'Vegetarian']),
      preparationTimeMinutes: 5,
      variants: {
        create: [
          { name: 'Standard (200ml)', priceDelta: 0, isDefault: true },
          { name: 'Grand (320ml)', priceDelta: 50, isDefault: false },
        ],
      },
      addons: {
        create: [
          { name: 'Oat Milk Sub', price: 45 },
          { name: 'Almond Milk Sub', price: 45 },
          { name: 'Extra Ristretto Shot', price: 60 },
          { name: 'Madagascar Vanilla Syrup', price: 35 },
        ],
      },
    },
  });

  // Product 2: Spanish Smoked Latte
  await prisma.product.upsert({
    where: { slug: 'spanish-smoked-latte' },
    update: {},
    create: {
      categoryId: catEspresso.id,
      name: 'Spanish Smoked Latte',
      slug: 'spanish-smoked-latte',
      description: 'Signature espresso layered with sweetened condensed milk and infused with light smoked cinnamon oak.',
      basePrice: 290,
      imageUrl: '/images/products/spanish-latte.jpg',
      model3dUrl: '/models/coffee-cup.glb',
      isAvailable: true,
      isFeatured: true,
      dietaryTags: JSON.stringify(['Contains Dairy', 'Signature']),
      preparationTimeMinutes: 6,
      variants: {
        create: [
          { name: 'Hot (250ml)', priceDelta: 0, isDefault: true },
          { name: 'Iced (350ml)', priceDelta: 30, isDefault: false },
        ],
      },
      addons: {
        create: [
          { name: 'Extra Shot', price: 60 },
          { name: 'Cinnamon Whipped Cream', price: 40 },
        ],
      },
    },
  });

  // Product 3: Nitro Cascara Cold Brew
  await prisma.product.upsert({
    where: { slug: 'nitro-cascara-cold-brew' },
    update: {},
    create: {
      categoryId: catCold.id,
      name: 'Nitro Cascara Cold Brew',
      slug: 'nitro-cascara-cold-brew',
      description: 'Nitrogen-charged 18-hour cold brew infused with sun-dried coffee cherry cascara for notes of honey and stonefruit.',
      basePrice: 310,
      imageUrl: '/images/products/cold-brew.jpg',
      model3dUrl: '/models/coffee-cup.glb',
      isAvailable: true,
      isFeatured: true,
      dietaryTags: JSON.stringify(['Vegan', 'Dairy-Free', 'Zero Sugar']),
      preparationTimeMinutes: 3,
      variants: {
        create: [
          { name: 'Regular (330ml)', priceDelta: 0, isDefault: true },
        ],
      },
    },
  });

  // Product 4: Golden Almond Croissant
  await prisma.product.upsert({
    where: { slug: 'golden-almond-croissant' },
    update: {},
    create: {
      categoryId: catPastries.id,
      name: 'Golden Almond Croissant',
      slug: 'golden-almond-croissant',
      description: 'Double-baked French butter croissant filled with frangipane almond cream and topped with toasted sliced almonds.',
      basePrice: 240,
      imageUrl: '/images/products/croissant.jpg',
      isAvailable: true,
      isFeatured: true,
      dietaryTags: JSON.stringify(['Contains Nuts', 'Contains Gluten', 'Contains Dairy']),
      preparationTimeMinutes: 2,
    },
  });

  // 5. Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME15' },
    update: {},
    create: {
      code: 'WELCOME15',
      discountPercent: 15.0,
      minOrderAmount: 300,
      maxUses: 500,
      isActive: true,
    },
  });

  console.log('--- Seeding Completed Successfully ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
