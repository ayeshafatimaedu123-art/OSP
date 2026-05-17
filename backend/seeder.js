require('dotenv').config();
const connectDB = require('./config/db');
const Category = require('./models/Category');
const Product = require('./models/Product');
const User = require('./models/User');

const categoriesData = [
  { name: 'Electronics', slug: 'electronics', description: 'Smart devices, gadgets and accessories.' },
  { name: 'Fashion', slug: 'fashion', description: 'Trendy apparel and footwear.' },
  { name: 'Home & Living', slug: 'home-living', description: 'Furniture, decor and kitchen essentials.' },
  { name: 'Sports', slug: 'sports', description: 'Active gear and fitness equipment.' },
  { name: 'Beauty', slug: 'beauty', description: 'Skincare and personal care products.' },
  { name: 'Toys', slug: 'toys', description: 'Fun toys and games for all ages.' },
];

const productsData = [
  {
    title: 'Premium Wireless Noise-Canceling Headphones',
    description: 'Experience crystal clear audio with active noise cancellation and a long-lasting battery.',
    price: 249.99,
    discountPrice: 199.99,
    category: 'electronics',
    stock: 25,
    brand: 'SoundWave',
    tags: ['wireless', 'audio', 'noise-canceling'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/3394668/pexels-photo-3394668.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Smart Fitness Tracker Watch',
    description: 'Keep track of steps, heart rate, and sleep patterns with this stylish wearable.',
    price: 99.99,
    discountPrice: 79.99,
    category: 'electronics',
    stock: 40,
    brand: 'FitPulse',
    tags: ['fitness', 'wearable', 'health'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/2338735/pexels-photo-2338735.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: '4K Ultra HD Smart LED TV',
    description: 'Enjoy vivid colors and sharp resolution on a sleek 55-inch smart display.',
    price: 599.99,
    discountPrice: 549.99,
    category: 'electronics',
    stock: 18,
    brand: 'VisionPro',
    tags: ['tv', '4k', 'smart'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/2256680/pexels-photo-2256680.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Modern Leather Jacket',
    description: 'A premium leather jacket with a tailored fit and stylish details.',
    price: 179.99,
    discountPrice: 149.99,
    category: 'fashion',
    stock: 30,
    brand: 'Urban Edge',
    tags: ['jacket', 'leather', 'fashion'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/2917320/pexels-photo-2917320.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Men’s Casual Sneakers',
    description: 'Comfortable sneakers for daily wear with breathable material and durable soles.',
    price: 89.99,
    discountPrice: 69.99,
    category: 'fashion',
    stock: 55,
    brand: 'Stride',
    tags: ['sneakers', 'casual', 'shoes'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Women’s Satin Blouse',
    description: 'Soft satin blouse with elegant draping for work or evenings out.',
    price: 49.99,
    discountPrice: 39.99,
    category: 'fashion',
    stock: 68,
    brand: 'LuxeWear',
    tags: ['blouse', 'women', 'fashion'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1858015/pexels-photo-1858015.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Wooden Dining Table Set',
    description: 'A modern dining table set with seating for six and a sleek wood finish.',
    price: 799.99,
    discountPrice: 699.99,
    category: 'home-living',
    stock: 12,
    brand: 'HomeCraft',
    tags: ['dining', 'furniture', 'home'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/1813998/pexels-photo-1813998.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Premium Memory Foam Mattress',
    description: 'Sleep better with pressure-relieving foam and breathable fabric cover.',
    price: 499.99,
    discountPrice: 449.99,
    category: 'home-living',
    stock: 21,
    brand: 'DreamSleep',
    tags: ['mattress', 'sleep', 'home'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/271743/pexels-photo-271743.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Ceramic Kitchen Cookware Set',
    description: '10-piece nonstick ceramic cookware set for healthy everyday cooking.',
    price: 129.99,
    discountPrice: 109.99,
    category: 'home-living',
    stock: 35,
    brand: 'Culina',
    tags: ['kitchen', 'cookware', 'home'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1109197/pexels-photo-1109197.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Adjustable Dumbbell Set',
    description: 'Space-saving dumbbells with adjustable weights for home workouts.',
    price: 229.99,
    discountPrice: 199.99,
    category: 'sports',
    stock: 27,
    brand: 'ForceFlex',
    tags: ['fitness', 'gym', 'sports'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Yoga Mat with Alignment Lines',
    description: 'Eco-friendly yoga mat with a non-slip surface and alignment guides.',
    price: 39.99,
    discountPrice: 29.99,
    category: 'sports',
    stock: 60,
    brand: 'ZenFlow',
    tags: ['yoga', 'wellness', 'exercise'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Indoor Smart Exercise Bike',
    description: 'Connect to live classes and monitor your workout performance from home.',
    price: 599.99,
    discountPrice: 549.99,
    category: 'sports',
    stock: 14,
    brand: 'CycleFit',
    tags: ['indoor', 'bike', 'fitness'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/4779768/pexels-photo-4779768.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Hydrating Face Serum',
    description: 'Lightweight serum with hyaluronic acid for glowing, hydrated skin.',
    price: 29.99,
    discountPrice: 24.99,
    category: 'beauty',
    stock: 82,
    brand: 'GlowLabs',
    tags: ['skincare', 'serum', 'beauty'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/798191/pexels-photo-798191.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Luxury Scented Candle Set',
    description: 'Set of three scented candles for a calming ambience at home.',
    price: 39.99,
    discountPrice: 34.99,
    category: 'beauty',
    stock: 50,
    brand: 'AromaLux',
    tags: ['candles', 'home', 'fragrance'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/5200849/pexels-photo-5200849.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Children’s Educational Robot Toy',
    description: 'Interactive robot that teaches coding basics with lights and sounds.',
    price: 59.99,
    discountPrice: 49.99,
    category: 'toys',
    stock: 44,
    brand: 'RoboKids',
    tags: ['robot', 'educational', 'toy'],
    isFeatured: true,
    images: ['https://images.pexels.com/photos/2788630/pexels-photo-2788630.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Building Blocks STEM Kit',
    description: 'Creative building kit designed to improve logic and motor skills.',
    price: 49.99,
    discountPrice: 42.99,
    category: 'toys',
    stock: 72,
    brand: 'BuildSmart',
    tags: ['blocks', 'STEM', 'educational'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/4057661/pexels-photo-4057661.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Remote Control Racing Car',
    description: 'High-speed RC car with durable off-road wheels and LED lights.',
    price: 69.99,
    discountPrice: 59.99,
    category: 'toys',
    stock: 49,
    brand: 'TurboDrive',
    tags: ['rc', 'car', 'toy'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/163038/remote-control-toy-car-electronic-163038.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Premium Laptop Backpack',
    description: 'Water-resistant backpack with padded laptop compartment and USB charging port.',
    price: 89.99,
    discountPrice: 74.99,
    category: 'electronics',
    stock: 33,
    brand: 'CarryPro',
    tags: ['backpack', 'travel', 'electronics'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1005324/pexels-photo-1005324.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Wireless Charging Stand',
    description: 'Fast wireless charger for phones and earbuds with sleek modern design.',
    price: 39.99,
    discountPrice: 29.99,
    category: 'electronics',
    stock: 66,
    brand: 'ChargeHub',
    tags: ['charger', 'wireless', 'accessory'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/5077046/pexels-photo-5077046.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Classic Denim Jeans',
    description: 'High-quality denim jeans with a comfortable stretch for everyday wear.',
    price: 69.99,
    discountPrice: 59.99,
    category: 'fashion',
    stock: 58,
    brand: 'DenimCo',
    tags: ['jeans', 'denim', 'fashion'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Stylish Women’s Handbag',
    description: 'Premium vegan leather handbag with multiple pockets and a modern silhouette.',
    price: 119.99,
    discountPrice: 99.99,
    category: 'fashion',
    stock: 45,
    brand: 'ChicCarry',
    tags: ['handbag', 'fashion', 'accessory'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Outdoor Patio String Lights',
    description: 'Warm LED patio lights for a cozy outdoor atmosphere.',
    price: 29.99,
    discountPrice: 24.99,
    category: 'home-living',
    stock: 90,
    brand: 'GlowHome',
    tags: ['lights', 'outdoor', 'home'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Luxury Bath Towel Set',
    description: 'Ultra-soft cotton towel set for a premium bathroom experience.',
    price: 59.99,
    discountPrice: 49.99,
    category: 'home-living',
    stock: 54,
    brand: 'SoftNest',
    tags: ['bath', 'towels', 'home'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/3763066/pexels-photo-3763066.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Gaming Mouse with RGB Lighting',
    description: 'Ergonomic gaming mouse with adjustable DPI and customizable LEDs.',
    price: 49.99,
    discountPrice: 39.99,
    category: 'electronics',
    stock: 47,
    brand: 'GamePro',
    tags: ['gaming', 'accessory', 'mouse'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/3945658/pexels-photo-3945658.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
  {
    title: 'Compact Bluetooth Speaker',
    description: 'Portable speaker with powerful sound and up to 12 hours of battery life.',
    price: 59.99,
    discountPrice: 49.99,
    category: 'electronics',
    stock: 38,
    brand: 'BeatBox',
    tags: ['speaker', 'portable', 'audio'],
    isFeatured: false,
    images: ['https://images.pexels.com/photos/1595394/pexels-photo-1595394.jpeg?auto=compress&cs=tinysrgb&w=800'],
  },
];

const seed = async () => {
  try {
    await connectDB();

    const existingProducts = await Product.countDocuments();
    const existingCategories = await Category.countDocuments();
    const existingUsers = await User.countDocuments({ role: 'admin' });

    if (!existingCategories) {
      const createdCategories = await Category.insertMany(categoriesData);
      console.log(`Created ${createdCategories.length} categories.`);
    } else {
      console.log('Categories already exist, skipping category seeding.');
    }

    const categoryMap = await Category.find().then((cats) => cats.reduce((map, cat) => ({ ...map, [cat.slug]: cat._id }), {}));

    if (existingProducts < 20) {
      const productsToCreate = productsData.map((product) => ({
        ...product,
        category: categoryMap[product.category],
      }));
      await Product.insertMany(productsToCreate);
      console.log(`Seeded ${productsToCreate.length} products.`);
    } else {
      console.log('Enough products already exist, skipping product seeding.');
    }

    if (!existingUsers) {
      const admin = await User.create({ name: 'Admin User', email: 'admin@example.com', password: 'Admin@123', role: 'admin' });
      console.log('Created admin user: admin@example.com / Admin@123');
    } else {
      console.log('Admin user already exists, skipping admin creation.');
    }

    const normalUserExists = await User.exists({ email: 'user@example.com' });
    if (!normalUserExists) {
      await User.create({ name: 'Demo User', email: 'user@example.com', password: 'User@123' });
      console.log('Created demo user: user@example.com / User@123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Seeder failed:', error);
    process.exit(1);
  }
};

seed();
