const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { createOrder, getMyOrders, getOrderById, cancelOrder } = require('../controllers/orderController');

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/cancel', protect, cancelOrder);

module.exports = router;
