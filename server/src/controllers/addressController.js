const prisma = require('../models/prisma');
const { haversineDistance, WAREHOUSE, MAX_KM } = require('../middleware/checkDeliveryRadius');

async function getAddresses(req, res) {
  const addresses = await prisma.address.findMany({ where: { userId: req.user.id } });
  res.json(addresses);
}

async function createAddress(req, res) {
  const { label, line1, line2, area, city, pincode, lat, lng, isDefault } = req.body;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

  if (isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const address = await prisma.address.create({
    data: { userId: req.user.id, label, line1, line2, area, city, pincode, lat, lng, isDefault: !!isDefault },
  });
  res.status(201).json(address);
}

async function updateAddress(req, res) {
  const address = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!address || address.userId !== req.user.id) return res.status(404).json({ error: 'Address not found' });

  if (req.body.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
  }
  const updated = await prisma.address.update({ where: { id: req.params.id }, data: req.body });
  res.json(updated);
}

async function deleteAddress(req, res) {
  const address = await prisma.address.findUnique({ where: { id: req.params.id } });
  if (!address || address.userId !== req.user.id) return res.status(404).json({ error: 'Address not found' });
  await prisma.address.delete({ where: { id: req.params.id } });
  res.json({ message: 'Address deleted' });
}

async function checkRange(req, res) {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

  const dist = haversineDistance(WAREHOUSE.lat, WAREHOUSE.lng, parseFloat(lat), parseFloat(lng));
  const inRange = dist <= MAX_KM;
  res.json({
    inRange,
    distance: parseFloat(dist.toFixed(2)),
    maxKm: MAX_KM,
    message: inRange
      ? `You're ${dist.toFixed(1)} km from the warehouse. Delivery available! ⚡`
      : `Quick-Zip doesn't deliver here yet. You're ${dist.toFixed(1)} km away. We deliver within ${MAX_KM} km.`,
  });
}

module.exports = { getAddresses, createAddress, updateAddress, deleteAddress, checkRange };
