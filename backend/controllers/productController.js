const Product = require('../models/Product');
const { cloudinary } = require('../config/cloudinary');
const { AppError } = require('../middleware/errorHandler');

exports.getProducts = async (req, res) => {
  const { keyword, category, minPrice, maxPrice, rating, sort, page = 1, limit = 12 } = req.query;
  const query = { isActive: true };

  if (keyword) query.$text = { $search: keyword };
  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (rating) query.rating = { $gte: Number(rating) };

  const sortOptions = {
    newest: '-createdAt', oldest: 'createdAt', 'price-asc': 'price',
    'price-desc': '-price', rating: '-rating', popular: '-sold',
  };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort(sortOptions[sort] || '-createdAt')
    .skip(skip).limit(Number(limit));

  res.json({ success: true, products, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
};

exports.getFeaturedProducts = async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true }).populate('category', 'name slug').limit(8);
  res.json({ success: true, products });
};

exports.getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, product });
};

exports.createProduct = async (req, res) => {
  const { title, description, price, discountPrice, category, stock, brand, tags, isFeatured } = req.body;
  const images = req.files?.map((f) => f.path) || [];
  const product = await Product.create({
    title, description, price, discountPrice, category, stock, brand,
    tags: tags ? JSON.parse(tags) : [], isFeatured: isFeatured === 'true', images,
  });
  await product.populate('category', 'name slug');
  res.status(201).json({ success: true, product });
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const updates = { ...req.body };
  if (updates.tags && typeof updates.tags === 'string') updates.tags = JSON.parse(updates.tags);
  if (req.files?.length) updates.images = [...product.images, ...req.files.map((f) => f.path)];
  const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('category', 'name slug');
  res.json({ success: true, product: updated });
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  for (const img of product.images) {
    const publicId = img.split('/').pop().split('.')[0];
    await cloudinary.uploader.destroy(`ecommerce/products/${publicId}`).catch(() => {});
  }
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
};

exports.addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) throw new AppError('Already reviewed', 400);
  product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment });
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
  await product.save();
  res.status(201).json({ success: true, message: 'Review added' });
};

exports.getAllProductsAdmin = async (req, res) => {
  const { page = 1, limit = 20, keyword } = req.query;
  const query = {};
  if (keyword) query.$text = { $search: keyword };
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);
  const products = await Product.find(query).populate('category', 'name').sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, products, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
};
