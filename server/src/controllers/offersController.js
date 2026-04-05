const prisma = require('../models/prisma');

async function validateOffer(req, res) {
  const { code, cartTotal } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code is required' });

  const offer = await prisma.offer.findUnique({ where: { code: code.toUpperCase() } });
  if (!offer || !offer.isActive) return res.status(404).json({ error: 'Invalid or expired coupon' });

  const now = new Date();
  if (offer.validFrom && now < offer.validFrom) return res.status(400).json({ error: 'Coupon not yet active' });
  if (offer.validUntil && now > offer.validUntil) return res.status(400).json({ error: 'Coupon has expired' });
  if (offer.maxUses && offer.usedCount >= offer.maxUses) return res.status(400).json({ error: 'Coupon usage limit reached' });
  if (cartTotal < parseFloat(offer.minOrder)) {
    return res.status(400).json({ error: `Minimum order amount is ₹${offer.minOrder} for this coupon` });
  }

  let discount = 0;
  if (offer.discountType === 'flat') {
    discount = parseFloat(offer.discountValue);
  } else {
    discount = parseFloat(((cartTotal * parseFloat(offer.discountValue)) / 100).toFixed(2));
  }

  res.json({ valid: true, discount, offer: { code: offer.code, description: offer.description, discountType: offer.discountType, discountValue: parseFloat(offer.discountValue) } });
}

module.exports = { validateOffer };
