const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { createPaymentIntent, confirmPayment } = require('../controllers/paymentController');

router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);

module.exports = router;
