const prisma = require('../models/prisma');
const crypto = require('crypto');
const { emitOrderStatusChanged } = require('../services/socketService');
const { assignOrderToNearestRider } = require('./orderController');

async function createPaymentOrder(req, res) {
  const { amount } = req.body;
  if (!amount) return res.status(400).json({ error: 'Amount is required' });

  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const rzpOrder = await rzp.orders.create({ amount: Math.round(amount * 100), currency: 'INR', receipt: `qz_${Date.now()}` });
    return res.json({ razorpayOrderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency });
  }

  // Stub for dev
  const mockOrderId = `order_${Date.now()}`;
  res.json({ razorpayOrderId: mockOrderId, amount: Math.round(amount * 100), currency: 'INR', dev_mode: true });
}

async function verifyPayment(req, res) {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

  if (process.env.RAZORPAY_KEY_SECRET) {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }
  }

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus: 'paid', status: 'confirmed' },
  });

  emitOrderStatusChanged(orderId, 'confirmed');
  assignOrderToNearestRider(order);

  res.json({ success: true, order });
}

async function webhook(req, res) {
  // Razorpay webhook handler placeholder
  res.json({ received: true });
}

module.exports = { createPaymentOrder, verifyPayment, webhook };
