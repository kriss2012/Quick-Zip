const router = require('express').Router();
const { getAllOrders, updateOrderStatus, getAdminProducts, getAllRiders, getAnalytics, createOffer } = require('../controllers/adminController');
const { createProduct, updateProduct } = require('../controllers/productController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('admin'));

router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.get('/riders', getAllRiders);
router.get('/analytics', getAnalytics);
router.post('/offers', createOffer);

module.exports = router;
