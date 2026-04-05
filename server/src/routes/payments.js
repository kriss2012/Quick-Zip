const router = require('express').Router();
const { createPaymentOrder, verifyPayment, webhook } = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

router.post('/create-order', requireAuth, createPaymentOrder);
router.post('/verify', requireAuth, verifyPayment);
router.post('/webhook', webhook);

module.exports = router;
