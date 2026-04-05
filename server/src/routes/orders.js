const router = require('express').Router();
const { createOrder, getOrders, getOrderById, cancelOrder, rateOrder } = require('../controllers/orderController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { checkDeliveryRadius } = require('../middleware/checkDeliveryRadius');

router.post('/', requireAuth, requireRole('customer'), checkDeliveryRadius, createOrder);
router.get('/', requireAuth, requireRole('customer'), getOrders);
router.get('/:id', requireAuth, getOrderById);
router.post('/:id/cancel', requireAuth, requireRole('customer'), cancelOrder);
router.post('/:id/rate', requireAuth, requireRole('customer'), rateOrder);

module.exports = router;
