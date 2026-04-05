const prisma = require('../models/prisma');

const WAREHOUSE = {
  lat: parseFloat(process.env.WAREHOUSE_LAT || '18.5562'),
  lng: parseFloat(process.env.WAREHOUSE_LNG || '73.9348'),
};
const MAX_KM = parseFloat(process.env.MAX_DELIVERY_KM || '10');

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function checkDeliveryRadius(req, res, next) {
  const { addressId } = req.body;
  if (!addressId) return res.status(400).json({ error: 'addressId is required' });

  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address) return res.status(400).json({ error: 'Address not found' });

  const dist = haversineDistance(
    WAREHOUSE.lat, WAREHOUSE.lng,
    parseFloat(address.lat), parseFloat(address.lng)
  );

  if (dist > MAX_KM) {
    return res.status(400).json({
      error: 'out_of_range',
      message: `Quick-Zip doesn't deliver here yet. Your address is ${dist.toFixed(1)} km away. We deliver within ${MAX_KM} km.`,
      distance: dist.toFixed(1),
    });
  }
  req.deliveryDistance = dist;
  next();
}

module.exports = { checkDeliveryRadius, haversineDistance, WAREHOUSE, MAX_KM };
