const prisma = require('../models/prisma');
const { emitOrderStatusChanged, emitRiderAssigned, emitNewOrderToRider } = require('../services/socketService');
const { haversineDistance, WAREHOUSE } = require('../middleware/checkDeliveryRadius');

let orderCounter = 1042;

function generateOrderNumber() {
  return `QZ-${orderCounter++}`;
}

function calculateDeliveryFee(distanceKm, subtotal) {
  if (subtotal >= 500) return 0;
  if (distanceKm <= 2) return 15;
  if (distanceKm <= 5) return 25;
  if (distanceKm <= 10) return 40;
  return 40;
}

function calculateRiderEarning(distanceKm) {
  const base = 30;
  const distBonus = Math.floor(distanceKm) * 8;
  const h = new Date().getHours();
  const isPeak = (h >= 12 && h <= 14) || (h >= 18 && h <= 21);
  const peakBonus = isPeak ? 20 : 0;
  return base + distBonus + peakBonus;
}

async function assignOrderToNearestRider(order) {
  try {
    const onlineRiders = await prisma.rider.findMany({
      where: { isOnline: true, currentOrderId: null },
      include: { user: { select: { id: true, name: true, phone: true } } },
    });

    const nearbyRiders = onlineRiders.filter(r => {
      if (!r.currentLat || !r.currentLng) return false;
      const dist = haversineDistance(WAREHOUSE.lat, WAREHOUSE.lng, parseFloat(r.currentLat), parseFloat(r.currentLng));
      return dist <= 5;
    });

    const address = await prisma.address.findUnique({ where: { id: order.addressId } });
    const items = await prisma.orderItem.findMany({
      where: { orderId: order.id },
      include: { product: { select: { name: true } } },
    });

    nearbyRiders.forEach(r => {
      emitNewOrderToRider(r.id, {
        orderId: order.id,
        orderNumber: order.orderNumber,
        address: address ? `${address.line1}, ${address.area}, ${address.city}` : 'Unknown',
        amount: parseFloat(order.total),
        items: items.map(i => ({ name: i.product.name, qty: i.quantity })),
        timeLimit: 30,
      });
    });

    // Auto-assign if no riders accept within 30s and at least one is nearby
    if (nearbyRiders.length > 0) {
      setTimeout(async () => {
        const updated = await prisma.order.findUnique({ where: { id: order.id } });
        if (updated && !updated.riderId && updated.status === 'confirmed') {
          const rider = nearbyRiders[0];
          await prisma.order.update({ where: { id: order.id }, data: { riderId: rider.id, status: 'packing' } });
          await prisma.rider.update({ where: { id: rider.id }, data: { currentOrderId: order.id } });
          emitRiderAssigned(order.id, { riderId: rider.id, name: rider.user.name, vehicle: rider.vehicleType });
          emitOrderStatusChanged(order.id, 'packing');
        }
      }, 30000);
    }
  } catch (err) {
    console.error('Assign rider error:', err);
  }
}

async function createOrder(req, res) {
  const { addressId, items, paymentMethod, notes, couponCode, razorpayOrderId } = req.body;

  if (!items || !items.length) return res.status(400).json({ error: 'Items are required' });

  // Validate products and calculate total
  const productIds = items.map(i => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds }, isActive: true } });

  if (products.length !== productIds.length) return res.status(400).json({ error: 'Some products are unavailable' });

  let subtotal = 0;
  const orderItems = items.map(item => {
    const product = products.find(p => p.id === item.productId);
    const lineTotal = parseFloat(product.price) * item.quantity;
    subtotal += lineTotal;
    return { productId: item.productId, quantity: item.quantity, price: parseFloat(product.price) };
  });

  const distanceKm = req.deliveryDistance || 3;
  const deliveryFee = calculateDeliveryFee(distanceKm, subtotal);
  const tax = parseFloat((subtotal * 0.05).toFixed(2));
  const total = subtotal + deliveryFee + tax;

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      customerId: req.user.id,
      addressId,
      status: paymentMethod === 'cod' ? 'confirmed' : 'pending',
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      razorpayOrderId,
      notes,
      items: { create: orderItems },
    },
    include: { items: { include: { product: true } }, address: true },
  });

  // Auto confirm COD and start assignment
  if (paymentMethod === 'cod') {
    setTimeout(() => {
      emitOrderStatusChanged(order.id, 'packing');
      assignOrderToNearestRider(order);
    }, 2000);
  }

  res.status(201).json(order);
}

async function getOrders(req, res) {
  const orders = await prisma.order.findMany({
    where: { customerId: req.user.id },
    include: { items: { include: { product: true } }, address: true, rider: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
}

async function getOrderById(req, res) {
  const order = await prisma.order.findFirst({
    where: { id: req.params.id, customerId: req.user.id },
    include: { items: { include: { product: true } }, address: true },
  });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
}

async function cancelOrder(req, res) {
  const order = await prisma.order.findFirst({ where: { id: req.params.id, customerId: req.user.id } });
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const secondsSinceCreated = (Date.now() - new Date(order.createdAt).getTime()) / 1000;
  if (secondsSinceCreated > 60 && order.status !== 'pending') {
    return res.status(400).json({ error: 'Cancellation window has passed (60 seconds)' });
  }

  const updated = await prisma.order.update({ where: { id: order.id }, data: { status: 'cancelled' } });
  emitOrderStatusChanged(order.id, 'cancelled');
  res.json(updated);
}

async function rateOrder(req, res) {
  const { rating, comment } = req.body;
  const order = await prisma.order.findFirst({
    where: { id: req.params.id, customerId: req.user.id, status: 'delivered' },
  });
  if (!order) return res.status(404).json({ error: 'Order not found or not delivered' });
  if (!order.riderId) return res.status(400).json({ error: 'No rider assigned to this order' });

  const review = await prisma.review.create({
    data: { orderId: order.id, customerId: req.user.id, riderId: order.riderId, rating, comment },
  });
  res.status(201).json(review);
}

module.exports = { createOrder, getOrders, getOrderById, cancelOrder, rateOrder, assignOrderToNearestRider };
