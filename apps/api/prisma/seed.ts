import { PrismaClient } from '@prisma/client';
import { hashSync } from 'bcryptjs';

const prisma = new PrismaClient();

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// Placeholder images (deterministic). Replace with real product shots later.
const img = (slug: string, n: number) => `https://picsum.photos/seed/${slug}-${n}/800/800`;

const categories = ['Laptops', 'Smartphones', 'Audio', 'Wearables', 'Gaming', 'Accessories'];

interface SeedBrand {
  name: string;
  tagline: string;
  description: string;
}

const brands: SeedBrand[] = [
  { name: 'Apple', tagline: 'Think different.', description: 'MacBooks, iPhones and the Apple ecosystem — official warranty, genuine stock. From the featherweight MacBook Air to the M4 Max powerhouses.' },
  { name: 'Dell', tagline: 'Innovation that performs.', description: 'XPS ultrabooks and dependable Inspiron laptops for work and study, backed by Dell’s legendary build quality.' },
  { name: 'HP', tagline: 'Keep reinventing.', description: 'From the convertible Spectre x360 to Victus gaming machines and everyday Pavilions — HP covers every kind of user.' },
  { name: 'Lenovo', tagline: 'Smarter technology for all.', description: 'ThinkPad reliability, Legion gaming power and Yoga versatility — Lenovo laptops for professionals, gamers and creators.' },
  { name: 'Asus', tagline: 'In search of incredible.', description: 'ROG and TUF gaming firepower plus stunning Zenbook OLED ultrabooks.' },
  { name: 'Acer', tagline: 'Made for everyone.', description: 'Predator gaming rigs, Swift ultrabooks and unbeatable-value Aspire laptops.' },
  { name: 'MSI', tagline: 'True gaming. True power.', description: 'Katana and Prestige series — gaming DNA with creator-grade displays.' },
  { name: 'Samsung', tagline: 'Do what you can’t.', description: 'Galaxy Book ultrabooks, Galaxy phones, watches and storage.' },
  { name: 'Sony', tagline: 'Be moved.', description: 'World-class audio and PlayStation gaming.' },
  { name: 'Xiaomi', tagline: 'Innovation for everyone.', description: 'Flagship value across phones and wearables.' },
  { name: 'JBL', tagline: 'Dare to listen.', description: 'Pro sound speakers and headphones.' },
  { name: 'Logitech', tagline: 'Designed to do.', description: 'Precision mice, keyboards and gaming gear.' },
  { name: 'Garmin', tagline: 'Beat yesterday.', description: 'GPS sports watches built for athletes.' },
  { name: 'Anker', tagline: 'Charge fast, live more.', description: 'Chargers and power banks you can trust.' },
];

type SeedProduct = {
  name: string;
  category: string;
  brand: string;
  price: number;
  compareAt?: number;
  stock: number;
  featured?: boolean;
  rating: number;
  description: string;
  specs: Record<string, string>;
};

/* Laptop specs use consistent keys for faceted filtering (ARCHITECTURE.md §11):
   Type, Processor, RAM, Storage, Display, Graphics, OS. */
const products: SeedProduct[] = [
  // ---- Laptops (core business) ----
  { name: 'MacBook Air 13" M4', category: 'Laptops', brand: 'Apple', price: 219900, stock: 12, featured: true, rating: 4.9, description: 'Impossibly thin, all-day battery, and the M4 chip that handles everything from browsing to 4K editing.', specs: { Type: 'Ultrabook', Processor: 'Apple M4', RAM: '16GB', Storage: '512GB SSD', Display: '13.6" Liquid Retina', Graphics: 'Apple 10-core GPU', OS: 'macOS' } },
  { name: 'MacBook Pro 14" M4 Pro', category: 'Laptops', brand: 'Apple', price: 339900, stock: 6, featured: true, rating: 4.9, description: 'M4 Pro performance for developers and creators, with a stunning Liquid Retina XDR display.', specs: { Type: 'Workstation', Processor: 'Apple M4 Pro', RAM: '24GB', Storage: '512GB SSD', Display: '14.2" XDR 120Hz', Graphics: 'Apple 16-core GPU', OS: 'macOS' } },
  { name: 'MacBook Pro 16" M4 Max', category: 'Laptops', brand: 'Apple', price: 549900, stock: 3, rating: 4.9, description: 'The ultimate Mac — M4 Max with 40-core GPU for film-grade editing, ML work and massive builds.', specs: { Type: 'Workstation', Processor: 'Apple M4 Max', RAM: '48GB', Storage: '1TB SSD', Display: '16.2" XDR 120Hz', Graphics: 'Apple 40-core GPU', OS: 'macOS' } },
  { name: 'Dell XPS 14', category: 'Laptops', brand: 'Dell', price: 254999, compareAt: 269999, stock: 7, featured: true, rating: 4.6, description: 'Premium ultrabook with InfinityEdge OLED display and Intel Core Ultra.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 7 155H', RAM: '32GB', Storage: '1TB SSD', Display: '14.5" OLED 3.2K', Graphics: 'RTX 4050', OS: 'Windows 11' } },
  { name: 'Dell Inspiron 15', category: 'Laptops', brand: 'Dell', price: 84999, stock: 25, rating: 4.3, description: 'The dependable do-everything laptop for office, classes and Netflix.', specs: { Type: 'Everyday', Processor: 'Intel Core i5-1334U', RAM: '16GB', Storage: '512GB SSD', Display: '15.6" FHD 120Hz', Graphics: 'Intel Iris Xe', OS: 'Windows 11' } },
  { name: 'HP Spectre x360 14', category: 'Laptops', brand: 'HP', price: 219999, compareAt: 234999, stock: 8, featured: true, rating: 4.7, description: 'Gem-cut convertible with a 2.8K OLED touchscreen that flips into a tablet.', specs: { Type: '2-in-1', Processor: 'Intel Core Ultra 7 155H', RAM: '32GB', Storage: '1TB SSD', Display: '14" 2.8K OLED Touch', Graphics: 'Intel Arc', OS: 'Windows 11' } },
  { name: 'HP Victus 15 RTX 4060', category: 'Laptops', brand: 'HP', price: 144999, stock: 14, rating: 4.4, description: 'Entry into serious gaming — 144Hz panel and RTX 4060 without breaking the bank.', specs: { Type: 'Gaming', Processor: 'Intel Core i7-13700H', RAM: '16GB', Storage: '512GB SSD', Display: '15.6" FHD 144Hz', Graphics: 'RTX 4060', OS: 'Windows 11' } },
  { name: 'HP Pavilion 15', category: 'Laptops', brand: 'HP', price: 92999, compareAt: 99999, stock: 30, rating: 4.2, description: 'Everyday essential with a comfortable keyboard and reliable battery.', specs: { Type: 'Everyday', Processor: 'Intel Core i5-1335U', RAM: '16GB', Storage: '512GB SSD', Display: '15.6" FHD', Graphics: 'Intel Iris Xe', OS: 'Windows 11' } },
  { name: 'Lenovo ThinkPad X1 Carbon Gen 12', category: 'Laptops', brand: 'Lenovo', price: 289999, stock: 9, rating: 4.7, description: 'The legendary business laptop — featherweight carbon fiber, brilliant keyboard, all-day battery.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 7 155H', RAM: '32GB', Storage: '1TB SSD', Display: '14" 2.8K OLED', Graphics: 'Intel Arc', OS: 'Windows 11 Pro' } },
  { name: 'Lenovo Legion 5 Pro RTX 4070', category: 'Laptops', brand: 'Lenovo', price: 244999, stock: 11, featured: true, rating: 4.7, description: 'Esports-grade gaming laptop with a 240Hz QHD+ display and RTX 4070 graphics.', specs: { Type: 'Gaming', Processor: 'AMD Ryzen 9 8945HS', RAM: '32GB', Storage: '1TB SSD', Display: '16" QHD+ 240Hz', Graphics: 'RTX 4070', OS: 'Windows 11' } },
  { name: 'Lenovo Yoga 7i 2-in-1', category: 'Laptops', brand: 'Lenovo', price: 119999, stock: 13, rating: 4.4, description: 'Flip-anywhere OLED convertible with pen support for notes and sketches.', specs: { Type: '2-in-1', Processor: 'Intel Core Ultra 5 125U', RAM: '16GB', Storage: '512GB SSD', Display: '14" WUXGA OLED Touch', Graphics: 'Intel Graphics', OS: 'Windows 11' } },
  { name: 'Asus ROG Zephyrus G14', category: 'Laptops', brand: 'Asus', price: 289999, stock: 5, featured: true, rating: 4.8, description: 'The benchmark compact gaming laptop — 3K OLED at 120Hz with RTX 4070 in a 1.5kg chassis.', specs: { Type: 'Gaming', Processor: 'AMD Ryzen 9 8945HS', RAM: '32GB', Storage: '1TB SSD', Display: '14" 3K OLED 120Hz', Graphics: 'RTX 4070', OS: 'Windows 11' } },
  { name: 'Asus Zenbook 14 OLED', category: 'Laptops', brand: 'Asus', price: 154999, compareAt: 164999, stock: 16, rating: 4.5, description: 'Featherlight ultrabook with a cinema-grade 3K OLED screen.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 7 155H', RAM: '16GB', Storage: '1TB SSD', Display: '14" 3K OLED', Graphics: 'Intel Arc', OS: 'Windows 11' } },
  { name: 'Asus TUF Gaming A15', category: 'Laptops', brand: 'Asus', price: 129999, stock: 18, rating: 4.3, description: 'Military-grade tough gaming on a budget with RTX 4050.', specs: { Type: 'Gaming', Processor: 'AMD Ryzen 7 7735HS', RAM: '16GB', Storage: '512GB SSD', Display: '15.6" FHD 144Hz', Graphics: 'RTX 4050', OS: 'Windows 11' } },
  { name: 'Acer Swift Go 14', category: 'Laptops', brand: 'Acer', price: 109999, stock: 20, rating: 4.3, description: 'OLED ultrabook value champion with Core Ultra AI features.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 5 125H', RAM: '16GB', Storage: '512GB SSD', Display: '14" 2.8K OLED', Graphics: 'Intel Arc', OS: 'Windows 11' } },
  { name: 'Acer Predator Helios Neo 16', category: 'Laptops', brand: 'Acer', price: 239999, compareAt: 259999, stock: 6, rating: 4.6, description: 'i9 firepower and a 165Hz WQXGA panel for serious frame chasers.', specs: { Type: 'Gaming', Processor: 'Intel Core i9-14900HX', RAM: '32GB', Storage: '1TB SSD', Display: '16" WQXGA 165Hz', Graphics: 'RTX 4070', OS: 'Windows 11' } },
  { name: 'Acer Aspire 5', category: 'Laptops', brand: 'Acer', price: 74999, stock: 40, rating: 4.1, description: 'The best-selling starter laptop for students and home offices.', specs: { Type: 'Everyday', Processor: 'Intel Core i5-1335U', RAM: '8GB', Storage: '512GB SSD', Display: '15.6" FHD', Graphics: 'Intel Iris Xe', OS: 'Windows 11' } },
  { name: 'MSI Katana 15', category: 'Laptops', brand: 'MSI', price: 159999, stock: 10, rating: 4.4, description: 'Dragon-blooded gaming with RTX 4060 and a fast 144Hz display.', specs: { Type: 'Gaming', Processor: 'Intel Core i7-13620H', RAM: '16GB', Storage: '1TB SSD', Display: '15.6" FHD 144Hz', Graphics: 'RTX 4060', OS: 'Windows 11' } },
  { name: 'MSI Prestige 14 AI Evo', category: 'Laptops', brand: 'MSI', price: 169999, stock: 9, rating: 4.5, description: 'Creator-grade OLED ultrabook with Intel Evo certification.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 7 155H', RAM: '32GB', Storage: '1TB SSD', Display: '14" 2.8K OLED', Graphics: 'Intel Arc', OS: 'Windows 11' } },
  { name: 'Samsung Galaxy Book4 Pro', category: 'Laptops', brand: 'Samsung', price: 184999, compareAt: 194999, stock: 8, rating: 4.5, description: 'AMOLED touchscreen ultrabook that pairs beautifully with your Galaxy phone.', specs: { Type: 'Ultrabook', Processor: 'Intel Core Ultra 7 155H', RAM: '16GB', Storage: '512GB SSD', Display: '14" 3K AMOLED Touch', Graphics: 'Intel Arc', OS: 'Windows 11' } },

  // ---- Smartphones ----
  { name: 'iPhone 16 Pro 256GB', category: 'Smartphones', brand: 'Apple', price: 199900, compareAt: 209900, stock: 12, rating: 4.8, description: 'The iPhone 16 Pro with A18 Pro chip, titanium design and a 48MP camera system.', specs: { Display: '6.3" Super Retina XDR', Chip: 'A18 Pro', Storage: '256GB', Camera: '48MP triple' } },
  { name: 'Galaxy S25 Ultra 512GB', category: 'Smartphones', brand: 'Samsung', price: 184999, stock: 8, rating: 4.7, description: 'Galaxy S25 Ultra with Snapdragon 8 Elite, 200MP camera and built-in S Pen.', specs: { Display: '6.9" QHD+ AMOLED 120Hz', Chip: 'Snapdragon 8 Elite', Storage: '512GB', Camera: '200MP quad' } },
  { name: 'Redmi Note 14 Pro', category: 'Smartphones', brand: 'Xiaomi', price: 38999, stock: 45, rating: 4.3, description: 'Best-in-class value with a 200MP camera and 120W fast charging.', specs: { Display: '6.67" AMOLED 120Hz', Storage: '256GB', Camera: '200MP', Charging: '120W' } },

  // ---- Audio ----
  { name: 'Sony WH-1000XM6', category: 'Audio', brand: 'Sony', price: 64999, stock: 18, rating: 4.8, description: 'Industry-leading noise cancellation, refined sound, and 30-hour battery life.', specs: { Kind: 'Over-ear ANC', Battery: '30h', Codec: 'LDAC' } },
  { name: 'AirPods Pro 3', category: 'Audio', brand: 'Apple', price: 42900, stock: 22, rating: 4.7, description: 'Adaptive audio, hearing health features, and seamless Apple ecosystem magic.', specs: { Kind: 'In-ear ANC', Battery: '7h + 24h case', Chip: 'H3' } },
  { name: 'JBL Charge 6', category: 'Audio', brand: 'JBL', price: 24999, stock: 35, rating: 4.5, description: 'Bold JBL Pro sound, 28 hours of playtime, and a built-in powerbank.', specs: { Output: '45W', Battery: '28h', Rating: 'IP68' } },

  // ---- Wearables ----
  { name: 'Apple Watch Series 11 GPS 45mm', category: 'Wearables', brand: 'Apple', price: 74900, stock: 14, rating: 4.8, description: 'The ultimate health companion — advanced sensors, brighter display, faster charging.', specs: { Display: '45mm Always-On Retina', Battery: '24h' } },
  { name: 'Galaxy Watch 8', category: 'Wearables', brand: 'Samsung', price: 45999, stock: 16, rating: 4.5, description: 'Sleek design with Galaxy AI health insights and multi-day battery.', specs: { Display: '1.5" AMOLED', Battery: '40h' } },
  { name: 'Garmin Forerunner 970', category: 'Wearables', brand: 'Garmin', price: 99999, stock: 7, rating: 4.7, description: 'Premium GPS running watch with AMOLED display and triathlon-grade metrics.', specs: { Display: '1.4" AMOLED', Battery: '15 days' } },

  // ---- Gaming ----
  { name: 'PlayStation 5 Pro', category: 'Gaming', brand: 'Sony', price: 114999, stock: 4, rating: 4.8, description: 'The most powerful PlayStation ever — 8K-ready with advanced ray tracing.', specs: { Storage: '2TB SSD', Output: 'Up to 8K' } },
  { name: 'Logitech G Pro X Superlight 2', category: 'Gaming', brand: 'Logitech', price: 21999, stock: 20, rating: 4.7, description: '60 grams of esports-winning wireless precision.', specs: { Weight: '60g', Sensor: 'HERO 2 32K DPI', Battery: '95h' } },

  // ---- Accessories ----
  { name: 'Logitech MX Master 3S', category: 'Accessories', brand: 'Logitech', price: 15999, compareAt: 17999, stock: 24, rating: 4.8, description: 'The productivity mouse: 8K DPI, quiet clicks, MagSpeed scrolling.', specs: { Sensor: '8000 DPI', Battery: '70 days' } },
  { name: 'Anker 737 Power Bank 24K', category: 'Accessories', brand: 'Anker', price: 18999, stock: 28, rating: 4.6, description: '24,000mAh with 140W output — charges a laptop at full speed.', specs: { Capacity: '24000mAh', Output: '140W' } },
  { name: 'Samsung T9 Portable SSD 2TB', category: 'Accessories', brand: 'Samsung', price: 27999, stock: 17, rating: 4.6, description: 'Pocket-size 2TB with 2,000MB/s transfers for creators on the move.', specs: { Capacity: '2TB', Speed: '2000MB/s' } },
  { name: 'Dell UltraSharp 27" 4K Monitor', category: 'Accessories', brand: 'Dell', price: 84999, stock: 8, rating: 4.7, description: 'Color-accurate 4K IPS Black monitor with 120Hz and a built-in USB-C hub.', specs: { Panel: '27" IPS Black 4K', Refresh: '120Hz', Hub: 'USB-C 90W' } },
];

async function main() {
  console.log('Seeding categories & brands...');
  const categoryMap = new Map<string, string>();
  for (const name of categories) {
    const c = await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: { name },
      create: { name, slug: slugify(name) },
    });
    categoryMap.set(name, c.id);
  }
  const brandMap = new Map<string, string>();
  for (const brand of brands) {
    const data = { name: brand.name, tagline: brand.tagline, description: brand.description };
    const b = await prisma.brand.upsert({
      where: { slug: slugify(brand.name) },
      update: data,
      create: { ...data, slug: slugify(brand.name) },
    });
    brandMap.set(brand.name, b.id);
  }

  console.log(`Seeding ${products.length} products...`);
  for (const p of products) {
    const slug = slugify(p.name);
    const data = {
      name: p.name,
      description: p.description,
      price: p.price,
      compareAt: p.compareAt ?? null,
      stock: p.stock,
      images: [img(slug, 1), img(slug, 2), img(slug, 3)],
      specs: p.specs,
      featured: p.featured ?? false,
      rating: p.rating,
      categoryId: categoryMap.get(p.category)!,
      brandId: brandMap.get(p.brand)!,
    };
    await prisma.product.upsert({
      where: { slug },
      update: data, // re-seeding refreshes the catalog
      create: { ...data, slug },
    });
  }

  console.log('Seeding demo user (demo@gadgethub.com / Password123)...');
  await prisma.user.upsert({
    where: { email: 'demo@gadgethub.com' },
    update: {},
    create: {
      email: 'demo@gadgethub.com',
      name: 'Demo User',
      passwordHash: hashSync('Password123', 10),
    },
  });

  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
