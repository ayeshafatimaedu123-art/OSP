const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getProducts, getFeaturedProducts, getProductById, addReview } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProductById);
router.post('/:id/reviews', protect, addReview);

module.exports = router;
