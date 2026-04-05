const router = require('express').Router();
const { getAvailableOrders, acceptOrder, markPickedUp, markOnTheWay, markDelivered, updateStatus, updateLocation, getEarnings, getStats } = require('../controllers/riderController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('rider'));

router.get('/orders/available', getAvailableOrders);
router.post('/orders/:id/accept', acceptOrder);
router.post('/orders/:id/picked-up', markPickedUp);
router.post('/orders/:id/on-the-way', markOnTheWay);
router.post('/orders/:id/delivered', markDelivered);
router.post('/status', updateStatus);
router.patch('/location', updateLocation);
router.get('/earnings', getEarnings);
router.get('/stats', getStats);

module.exports = router;
