const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

function deterministicProductId(name) {
  return require('crypto')
    .createHash('md5')
    .update(name)
    .digest('hex')
    .slice(0, 32)
    .replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
}

async function main() {
  console.log('🌱 Seeding Quick-Zip database...');

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { phone: '+911111111111' },
    update: {},
    create: {
      phone: '+911111111111',
      email: 'admin@quickzip.in',
      name: 'Admin User',
      role: 'admin',
      passwordHash: adminPassword,
      isVerified: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Sample customer
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customer = await prisma.user.upsert({
    where: { phone: '+919876543210' },
    update: {},
    create: {
      phone: '+919876543210',
      email: 'krish@example.com',
      name: 'Krish Mehta',
      role: 'customer',
      passwordHash: customerPassword,
      isVerified: true,
    },
  });

  // Customer address (within 10km of warehouse in Kharadi)
  const existingAddress = await prisma.address.findFirst({ where: { userId: customer.id } });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        label: 'Home',
        line1: '204, Viman Palms',
        line2: 'Viman Nagar',
        area: 'Viman Nagar',
        city: 'Pune',
        pincode: '411014',
        lat: 18.5679,
        lng: 73.9143,
        isDefault: true,
      },
    });
  }
  console.log('✅ Customer user created:', customer.email);

  // Sample rider
  const riderPassword = await bcrypt.hash('rider123', 10);
  const riderUser = await prisma.user.upsert({
    where: { phone: '+917890123456' },
    update: {},
    create: {
      phone: '+917890123456',
      name: 'Ravi Patil',
      role: 'rider',
      passwordHash: riderPassword,
      isVerified: true,
    },
  });
  await prisma.rider.upsert({
    where: { id: riderUser.id },
    update: {},
    create: {
      id: riderUser.id,
      vehicleType: 'Bike',
      vehicleNumber: 'MH12AB1234',
      licenseNumber: 'PUNE20220001',
      isOnline: true,
      currentLat: 18.5532,
      currentLng: 73.9388,
      rating: 4.8,
      totalDeliveries: 142,
      totalEarnings: 18320,
    },
  });
  console.log('✅ Rider user created');

  // Products
  const products = [
    // Fruits & Vegetables
    { name: 'Fresh Spinach', category: 'Fruits & Vegetables', price: 29, mrp: 40, unit: '250g', stock: 50, isFeatured: true, sortOrder: 1, imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80', description: 'Farm-fresh spinach, washed and ready to cook' },
    { name: 'Tomatoes', category: 'Fruits & Vegetables', price: 35, mrp: 45, unit: '500g', stock: 80, isFeatured: true, sortOrder: 2, imageUrl: 'https://images.unsplash.com/photo-1546094096-0df4bcaad30e?w=400&q=80', description: 'Ripe, juicy red tomatoes' },
    { name: 'Bananas', category: 'Fruits & Vegetables', price: 49, mrp: 60, unit: '6 pcs', stock: 60, isFeatured: false, sortOrder: 3, imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80', description: 'Sweet Robusta bananas' },
    { name: 'Carrots', category: 'Fruits & Vegetables', price: 39, mrp: 50, unit: '500g', stock: 40, isFeatured: false, sortOrder: 4, imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80', description: 'Crispy fresh carrots' },
    { name: 'Apples', category: 'Fruits & Vegetables', price: 149, mrp: 180, unit: '4 pcs', stock: 35, isFeatured: true, sortOrder: 5, imageUrl: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&q=80', description: 'Premium Shimla apples' },
    { name: 'Onions', category: 'Fruits & Vegetables', price: 45, mrp: 55, unit: '1 kg', stock: 100, isFeatured: false, sortOrder: 6, imageUrl: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&q=80', description: 'Red onions, freshly harvested' },
    { name: 'Broccoli', category: 'Fruits & Vegetables', price: 89, mrp: 110, unit: '1 pc', stock: 30, isFeatured: false, sortOrder: 7, imageUrl: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80', description: 'Fresh green broccoli' },
    { name: 'Blueberries', category: 'Fruits & Vegetables', price: 299, mrp: 350, unit: '125g', stock: 20, isFeatured: true, sortOrder: 8, imageUrl: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400&q=80', description: 'Imported fresh blueberries' },
    
    // Dairy & Eggs
    { name: 'Amul Toned Milk', category: 'Dairy & Eggs', price: 62, mrp: 62, unit: '1 Litre', stock: 120, isFeatured: true, sortOrder: 9, imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80', description: 'Fresh toned milk, pasteurised' },
    { name: 'Amul Butter', category: 'Dairy & Eggs', price: 58, mrp: 60, unit: '100g', stock: 75, isFeatured: true, sortOrder: 10, imageUrl: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80', description: 'Rich creamy salted butter' },
    { name: 'Farm Eggs', category: 'Dairy & Eggs', price: 90, mrp: 100, unit: '12 pcs', stock: 50, isFeatured: false, sortOrder: 11, imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80', description: 'Free-range brown eggs' },
    { name: 'Paneer', category: 'Dairy & Eggs', price: 89, mrp: 100, unit: '200g', stock: 30, isFeatured: true, sortOrder: 12, imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80', description: 'Fresh homestyle paneer' },
    { name: 'Greek Yogurt', category: 'Dairy & Eggs', price: 45, mrp: 50, unit: '90g', stock: 60, isFeatured: false, sortOrder: 13, imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80', description: 'Creamy high-protein yogurt' },

    // Snacks & Munchies
    { name: "Lay's Classic Salted", category: 'Snacks', price: 20, mrp: 20, unit: '52g', stock: 200, isFeatured: false, sortOrder: 14, imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80', description: 'Crispy salted potato chips' },
    { name: 'Dark Fantasy Choco Fills', category: 'Snacks', price: 30, mrp: 30, unit: '75g', stock: 150, isFeatured: true, sortOrder: 15, imageUrl: 'https://images.unsplash.com/photo-1564758866811-4780aa0a8dc8?w=400&q=80', description: 'Chocolate filled cookies' },
    { name: 'Kurkure Masala Munch', category: 'Snacks', price: 20, mrp: 20, unit: '90g', stock: 180, isFeatured: false, sortOrder: 16, imageUrl: 'https://images.unsplash.com/photo-1627308595171-d1b5d67129c4?w=400&q=80', description: 'Crunchy corn puffs' },
    { name: 'Roasted Almonds', category: 'Snacks', price: 189, mrp: 220, unit: '100g', stock: 45, isFeatured: true, sortOrder: 17, imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400&q=80', description: 'Premium California almonds' },

    // Beverages
    { name: 'Coca-Cola', category: 'Beverages', price: 45, mrp: 45, unit: '750ml', stock: 100, isFeatured: true, sortOrder: 18, imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', description: 'Refreshing cola drink' },
    { name: 'Paperboat Aamras', category: 'Beverages', price: 30, mrp: 35, unit: '250ml', stock: 80, isFeatured: false, sortOrder: 19, imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80', description: 'Real mango pulp drink' },
    { name: 'Minute Maid Pulpy Orange', category: 'Beverages', price: 35, mrp: 40, unit: '400ml', stock: 90, isFeatured: false, sortOrder: 20, imageUrl: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80', description: 'Orange juice with real pulp' },
    { name: 'Nescafé Classic', category: 'Beverages', price: 165, mrp: 180, unit: '50g', stock: 40, isFeatured: true, sortOrder: 21, imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&q=80', description: 'Pure instant coffee' },

    // Bakery
    { name: 'Britannia Bread', category: 'Bakery', price: 42, mrp: 45, unit: '400g', stock: 60, isFeatured: false, sortOrder: 22, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', description: 'Soft sandwich bread' },
    { name: 'Croissant', category: 'Bakery', price: 55, mrp: 65, unit: '2 pcs', stock: 25, isFeatured: true, sortOrder: 23, imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', description: 'Buttery flaky croissants' },
    { name: 'Chocolate Muffin', category: 'Bakery', price: 45, mrp: 60, unit: '1 pc', stock: 35, isFeatured: false, sortOrder: 24, imageUrl: 'https://images.unsplash.com/photo-1607958996333-cd1a2dbd4d5d?w=400&q=80', description: 'Soft and gooey chocolate muffin' },

    // Household
    { name: 'Vim Dishwash Bar', category: 'Household', price: 29, mrp: 35, unit: '200g', stock: 100, isFeatured: false, sortOrder: 25, imageUrl: 'https://images.unsplash.com/photo-1585837575652-267cc732b67e?w=400&q=80', description: 'Grease-cutting dish bar' },
    { name: 'Harpic Toilet Cleaner', category: 'Household', price: 89, mrp: 99, unit: '500ml', stock: 60, isFeatured: false, sortOrder: 26, imageUrl: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80', description: 'Powerful toilet disinfectant' },
    { name: 'Surf Excel Matic', category: 'Household', price: 249, mrp: 280, unit: '1 kg', stock: 40, isFeatured: true, sortOrder: 27, imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&q=80', description: 'Detergent for washing machines' },
  ];

  for (const product of products) {
    const productId = deterministicProductId(product.name);
    await prisma.product.upsert({
      where: { id: productId },
      update: {},
      create: {
        id: productId,
        ...product,
        price: product.price,
        mrp: product.mrp,
      },
    });
  }
  console.log(`✅ ${products.length} products seeded`);

  // Offers
  const offers = [
    { code: 'FIRSTZIP', description: 'First order discount', discountType: 'flat', discountValue: 50, minOrder: 199, maxUses: 1000, isActive: true },
    { code: 'ZIP20', description: '20% off on orders above ₹500', discountType: 'percent', discountValue: 20, minOrder: 500, maxUses: 500, isActive: true },
    { code: 'FREEZIP', description: 'Free delivery on orders above ₹300', discountType: 'flat', discountValue: 40, minOrder: 300, maxUses: 2000, isActive: true },
  ];

  for (const offer of offers) {
    await prisma.offer.upsert({
      where: { code: offer.code },
      update: {},
      create: {
        ...offer,
        discountValue: offer.discountValue,
        minOrder: offer.minOrder,
      },
    });
  }
  console.log('✅ Offers seeded');

  console.log('🎉 Quick-Zip database seeded successfully!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
