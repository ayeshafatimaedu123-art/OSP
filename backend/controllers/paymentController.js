const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const { AppError } = require('../middleware/errorHandler');

exports.createPaymentIntent = async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  if (order.user.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.totalPrice * 100), currency: 'usd',
    metadata: { orderId: order._id.toString(), userId: req.user._id.toString() },
  });
  order.stripePaymentIntentId = paymentIntent.id;
  await order.save();
  res.json({ success: true, clientSecret: paymentIntent.client_secret });
};

exports.confirmPayment = async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  if (order.stripePaymentIntentId) {
    const intent = await stripe.paymentIntents.retrieve(order.stripePaymentIntentId);
    if (intent.status === 'succeeded') {
      order.paymentStatus = 'paid'; order.paidAt = new Date(); order.orderStatus = 'processing';
      await order.save();
    }
  }
  res.json({ success: true, order });
};

exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try { event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET); }
  catch (err) { return res.status(400).send(`Webhook Error: ${err.message}`); }
  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const order = await Order.findOne({ stripePaymentIntentId: intent.id });
    if (order) { order.paymentStatus = 'paid'; order.paidAt = new Date(); order.orderStatus = 'processing'; await order.save(); }
  }
  res.json({ received: true });
};
