import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: 'cakes', name: 'Cakes & Baked Goods', nameNe: 'केक र बेकरी', icon: '🎂', sortOrder: 1 },
  { slug: 'flowers', name: 'Flowers & Bouquets', nameNe: 'फूल र माला', icon: '💐', sortOrder: 2 },
  { slug: 'chocolates', name: 'Chocolates & Sweets', nameNe: 'चकलेट र मिठाई', icon: '🍫', sortOrder: 3 },
  { slug: 'hampers', name: 'Gift Hampers', nameNe: 'उपहार टोकरी', icon: '🎁', sortOrder: 4 },
  { slug: 'fruits', name: 'Fruits & Healthy', nameNe: 'फलफूल', icon: '🍎', sortOrder: 5 },
  { slug: 'personalized', name: 'Personalized Items', nameNe: 'व्यक्तिगत उपहार', icon: '💌', sortOrder: 6 },
  { slug: 'party', name: 'Party Supplies', nameNe: 'पार्टी सामग्री', icon: '🎉', sortOrder: 7 },
  { slug: 'mithai', name: 'Mithai & Local Sweets', nameNe: 'मिठाई', icon: '🍬', sortOrder: 8 },
];

const PRODUCTS = [
  { slug: 'chocolate-birthday-cake', name: 'Chocolate Birthday Cake', nameNe: 'चकलेट बर्थडे केक', category: 'cakes', price: 850, featured: true, tags: ['birthday'] },
  { slug: 'vanilla-cake-500g', name: 'Vanilla Cake 500g', nameNe: 'भ्यानिला केक', category: 'cakes', price: 650, tags: ['birthday'] },
  { slug: 'red-velvet-cake', name: 'Red Velvet Cake', nameNe: 'रेड भेल्भेट केक', category: 'cakes', price: 950, featured: true, tags: ['anniversary'] },
  { slug: 'cupcake-box-6', name: 'Cupcake Box (6 pcs)', nameNe: 'कपकेक बक्स', category: 'cakes', price: 480, tags: ['birthday'] },
  { slug: 'red-roses-12', name: 'Red Roses Bouquet (12)', nameNe: 'रातो गुलाब माला', category: 'flowers', price: 750, featured: true, tags: ['valentine', 'anniversary'] },
  { slug: 'mixed-flower-bouquet', name: 'Mixed Flower Bouquet', nameNe: 'मिश्रित फूल माला', category: 'flowers', price: 600, tags: ['birthday'] },
  { slug: 'marigold-garland', name: 'Marigold Garland', nameNe: 'सयपत्री माला', category: 'flowers', price: 350, tags: ['dashain', 'tihar'] },
  { slug: 'orchid-bouquet', name: 'Orchid Bouquet', nameNe: 'अर्किड माला', category: 'flowers', price: 900, featured: true, tags: ['anniversary'] },
  { slug: 'cadbury-celebrations', name: 'Cadbury Celebrations', nameNe: 'क्याडबरी सेलिब्रेसन', category: 'chocolates', price: 450, tags: ['birthday'] },
  { slug: 'ferrero-rocher-16', name: 'Ferrero Rocher 16pc', nameNe: 'फेरेरो रोशे', category: 'chocolates', price: 1200, featured: true, tags: ['anniversary'] },
  { slug: 'dairy-milk-hamper', name: 'Dairy Milk Hamper', nameNe: 'डेरी मिल्क ह्याम्पर', category: 'chocolates', price: 550, tags: ['birthday'] },
  { slug: 'assorted-chocolates', name: 'Assorted Chocolates Box', nameNe: 'मिश्रित चकलेट', category: 'chocolates', price: 700, tags: [] },
  { slug: 'birthday-hamper', name: 'Birthday Surprise Hamper', nameNe: 'जन्मदिन ह्याम्पर', category: 'hampers', price: 1500, featured: true, tags: ['birthday'] },
  { slug: 'dashain-hamper', name: 'Dashain Festival Hamper', nameNe: 'दशैं ह्याम्पर', category: 'hampers', price: 1200, tags: ['dashain'] },
  { slug: 'valentine-combo', name: 'Valentine Combo', nameNe: 'भ्यालेन्टाइन कम्बो', category: 'hampers', price: 1100, featured: true, tags: ['valentine'] },
  { slug: 'fruit-basket-premium', name: 'Premium Fruit Basket', nameNe: 'प्रिमियम फलफूल टोकरी', category: 'fruits', price: 800, tags: ['get-well'] },
  { slug: 'seasonal-fruit-box', name: 'Seasonal Fruit Box', nameNe: 'मौसमी फल बक्स', category: 'fruits', price: 550, tags: [] },
  { slug: 'custom-mug', name: 'Custom Photo Mug', nameNe: 'फोटो मग', category: 'personalized', price: 400, tags: ['birthday'] },
  { slug: 'greeting-card-deluxe', name: 'Deluxe Greeting Card Set', nameNe: 'ग्रीटिंग कार्ड', category: 'personalized', price: 250, tags: [] },
  { slug: 'balloon-bouquet', name: 'Balloon Bouquet', nameNe: 'बलुन माला', category: 'party', price: 450, tags: ['birthday'] },
  { slug: 'party-decor-set', name: 'Party Decor Set', nameNe: 'पार्टी सजावट', category: 'party', price: 650, tags: ['birthday'] },
  { slug: 'laddu-box-500g', name: 'Laddu Box 500g', nameNe: 'लड्डु बक्स', category: 'mithai', price: 400, tags: ['dashain', 'tihar'] },
  { slug: 'rasgulla-platter', name: 'Rasgulla Platter', nameNe: 'रसगुल्ला', category: 'mithai', price: 350, tags: [] },
  { slug: 'sel-roti-combo', name: 'Sel Roti Combo', nameNe: 'सेल रोटी कम्बो', category: 'mithai', price: 300, tags: ['dashain'] },
  { slug: 'mixed-mithai-box', name: 'Mixed Mithai Box 1kg', nameNe: 'मिश्रित मिठाई', category: 'mithai', price: 700, featured: true, tags: ['tihar'] },
];

async function main() {
  console.log('Seeding Jhilko catalog...');

  const province = await prisma.province.upsert({
    where: { id: 'seed-province-1' },
    update: {},
    create: { id: 'seed-province-1', name: 'Koshi Province', nameNe: 'कोशी प्रदेश' },
  });

  const districts = await Promise.all(
    [
      { id: 'seed-dist-butwal', name: 'Rupandehi', nameNe: 'रुपन्देही' },
      { id: 'seed-dist-dharan', name: 'Sunsari', nameNe: 'सुनसरी' },
      { id: 'seed-dist-biratnagar', name: 'Morang', nameNe: 'मोरङ' },
    ].map((d) =>
      prisma.district.upsert({
        where: { id: d.id },
        update: {},
        create: { ...d, provinceId: province.id },
      }),
    ),
  );

  const cities = await Promise.all(
    [
      { id: 'seed-city-butwal', slug: 'butwal', name: 'Butwal', nameNe: 'बुटवल', districtId: 'seed-dist-butwal', lat: 27.7000, lng: 83.4483 },
      { id: 'seed-city-dharan', slug: 'dharan', name: 'Dharan', nameNe: 'धरान', districtId: 'seed-dist-dharan', lat: 26.8147, lng: 87.2848 },
      { id: 'seed-city-biratnagar', slug: 'biratnagar', name: 'Biratnagar', nameNe: 'विराटनगर', districtId: 'seed-dist-biratnagar', lat: 26.4525, lng: 87.2718 },
    ].map((c) =>
      prisma.city.upsert({
        where: { id: c.id },
        update: { isActive: true },
        create: {
          id: c.id,
          slug: c.slug,
          name: c.name,
          nameNe: c.nameNe,
          districtId: c.districtId,
          latitude: c.lat,
          longitude: c.lng,
          isActive: true,
          coverageRadius: 15,
        },
      }),
    ),
  );

  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  const categoryMap = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id]),
  );

  let imgIndex = 1;
  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        nameNe: p.nameNe,
        isFeatured: p.featured ?? false,
        categoryId: categoryMap[p.category],
        tags: p.tags,
      },
      create: {
        slug: p.slug,
        name: p.name,
        nameNe: p.nameNe,
        description: `Locally sourced ${p.name} — delivered same day.`,
        categoryId: categoryMap[p.category],
        tags: p.tags,
        occasions: p.tags,
        isFeatured: p.featured ?? false,
        isActive: true,
      },
    });

    await prisma.productVariant.upsert({
      where: { id: `variant-${p.slug}` },
      update: { basePrice: p.price },
      create: {
        id: `variant-${p.slug}`,
        productId: product.id,
        name: 'Standard',
        basePrice: p.price,
        partnerCost: Math.round(p.price * 0.65),
        stock: 'AVAILABLE',
      },
    });

    await prisma.productImage.upsert({
      where: { id: `img-${p.slug}` },
      update: {},
      create: {
        id: `img-${p.slug}`,
        productId: product.id,
        url: `https://picsum.photos/seed/jhilko${imgIndex}/600/600`,
        alt: p.name,
        isPrimary: true,
        sortOrder: 0,
      },
    });
    imgIndex += 1;

    for (const city of cities) {
      await prisma.productCityAvailability.upsert({
        where: { productId_cityId: { productId: product.id, cityId: city.id } },
        update: { isAvailable: true },
        create: { productId: product.id, cityId: city.id, isAvailable: true },
      });
    }
  }

  await prisma.zone.upsert({
    where: { id: 'seed-zone-butwal' },
    update: {},
    create: {
      id: 'seed-zone-butwal',
      name: 'Butwal Bazaar',
      cityId: 'seed-city-butwal',
      baseDeliveryFee: 100,
    },
  });

  const adminHash = await argon2.hash('Admin123!Jhilko');
  await prisma.adminUser.upsert({
    where: { email: 'admin@jhilko.com.np' },
    update: {},
    create: {
      email: 'admin@jhilko.com.np',
      name: 'Jhilko Admin',
      role: 'SUPER_ADMIN',
      passwordHash: adminHash,
    },
  });

  const partnerHash = await argon2.hash('Partner123!Jhilko');
  await prisma.partner.upsert({
    where: { phone: '+9779800000001' },
    update: {
      kycStatus: 'APPROVED',
      isActive: true,
      passwordHash: partnerHash,
    },
    create: {
      id: 'seed-partner-butwal',
      name: 'Ram Partner',
      phone: '+9779800000001',
      email: 'partner@jhilko.com.np',
      passwordHash: partnerHash,
      cityId: 'seed-city-butwal',
      kycStatus: 'APPROVED',
      isActive: true,
      isOnline: true,
      kycVerifiedAt: new Date(),
      bankName: 'NIC Asia',
      bankAccountNumber: '1234567890',
      bankBranch: 'Butwal',
      phoneVerifiedAt: new Date(),
    },
  });

  console.log(
    `Seeded ${cities.length} cities, ${CATEGORIES.length} categories, ${PRODUCTS.length} products, 1 admin, 1 partner.`,
  );
  console.log('Admin login: admin@jhilko.com.np / Admin123!Jhilko');
  console.log('Partner login: partner@jhilko.com.np / Partner123!Jhilko');

  const promoFrom = new Date();
  const promoUntil = new Date(promoFrom);
  promoUntil.setFullYear(promoUntil.getFullYear() + 1);

  await prisma.promoCode.upsert({
    where: { code: 'DASHAIN10' },
    update: { isActive: true },
    create: {
      code: 'DASHAIN10',
      description: '10% off subtotal — seed promo',
      discountType: 'PERCENT',
      discountValue: 10,
      maxDiscount: 500,
      minOrderValue: 500,
      usageLimit: 1000,
      validFrom: promoFrom,
      validUntil: promoUntil,
      isActive: true,
      applicableCities: [],
    },
  });
  console.log('Promo code: DASHAIN10 (10% off, min Rs. 500 order)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
