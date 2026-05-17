const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { getAllProductsAdmin, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { getAllOrdersAdmin, updateOrderStatus, getDashboardStats } = require('../controllers/orderController');
const { getAllUsers, getUserById, updateUser, deleteUser, toggleUserStatus } = require('../controllers/userController');
const { getAllCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/products', getAllProductsAdmin);
router.post('/products', upload.array('images', 5), createProduct);
router.put('/products/:id', upload.array('images', 5), updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getAllOrdersAdmin);
router.put('/orders/:id', updateOrderStatus);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/categories', getAllCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
