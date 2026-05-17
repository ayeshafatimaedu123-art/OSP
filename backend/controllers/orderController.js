const Order = require('../models/Order');
const Product = require('../models/Product');
const { AppError } = require('../middleware/errorHandler');

exports.createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!items || items.length === 0) throw new AppError('No order items', 400);
  const orderItems = [];
  let itemsPrice = 0;
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) throw new AppError(`Product ${item.product} not found`, 404);
    if (product.stock < item.quantity) throw new AppError(`Insufficient stock for ${product.title}`, 400);
    orderItems.push({ product: product._id, title: product.title, image: product.images[0] || '', price: product.discountPrice || product.price, quantity: item.quantity });
    itemsPrice += (product.discountPrice || product.price) * item.quantity;
  }
  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxPrice = parseFloat((0.08 * itemsPrice).toFixed(2));
  const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  const order = await Order.create({ user: req.user._id, items: orderItems, shippingAddress, paymentMethod: paymentMethod || 'stripe', itemsPrice, shippingPrice, taxPrice, totalPrice });
  res.status(201).json({ success: true, order });
};

exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.json({ success: true, orders });
};

exports.getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new AppError('Order not found', 404);
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') throw new AppError('Not authorized', 403);
  res.json({ success: true, order });
};

exports.getAllOrdersAdmin = async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query).populate('user', 'name email').sort('-createdAt').skip(skip).limit(Number(limit));
  res.json({ success: true, orders, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
};

exports.updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  order.orderStatus = orderStatus;
  if (orderStatus === 'delivered') order.deliveredAt = new Date();
  if (orderStatus === 'delivered' && order.paymentStatus === 'pending') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity, sold: item.quantity } });
    }
  }
  await order.save();
  res.json({ success: true, order });
};

exports.cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (!['pending', 'processing'].includes(order.orderStatus)) throw new AppError('Cannot cancel order at this stage', 400);
  order.orderStatus = 'cancelled';
  await order.save();
  res.json({ success: true, order });
};

exports.getDashboardStats = async (req, res) => {
  const User = require('../models/User');
  const [totalUsers, totalProducts, totalOrders, revenueData] = await Promise.all([
    User.countDocuments(), Product.countDocuments(), Order.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
  ]);
  const totalRevenue = revenueData[0]?.total || 0;
  const orderStatusStats = await Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]);
  const monthlySales = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } }, { $limit: 12 },
  ]);
  const recentOrders = await Order.find().populate('user', 'name email').sort('-createdAt').limit(5);
  res.json({ success: true, stats: { totalUsers, totalProducts, totalOrders, totalRevenue }, orderStatusStats, monthlySales, recentOrders });
};
