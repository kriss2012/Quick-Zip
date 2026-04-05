const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const prisma = require('../models/prisma');

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateOrderPrefix() {
  return 'QZ-' + Math.floor(1000 + Math.random() * 9000);
}

async function sendOtp(req, res) {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone is required' });

  // Find or create user
  let user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    user = await prisma.user.create({
      data: { phone, role: 'customer' },
    });
  }

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

  await prisma.otpCode.create({
    data: { userId: user.id, phone, code, expiresAt },
  });

  // In production: send via Twilio
  if (process.env.TWILIO_SID && process.env.TWILIO_AUTH_TOKEN) {
    const twilio = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
    await twilio.messages.create({
      body: `Your Quick-Zip OTP is ${code}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE,
      to: phone,
    });
  } else {
    // Dev mode: log the OTP
    console.log(`📱 OTP for ${phone}: ${code}`);
  }

  res.json({ message: 'OTP sent successfully', dev_otp: process.env.NODE_ENV === 'development' ? code : undefined });
}

async function verifyOtp(req, res) {
  const { phone, code } = req.body;
  if (!phone || !code) return res.status(400).json({ error: 'Phone and OTP are required' });

  const otp = await prisma.otpCode.findFirst({
    where: { phone, code, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) return res.status(400).json({ error: 'Invalid or expired OTP' });

  await prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });
  await prisma.user.update({ where: { id: otp.userId }, data: { isVerified: true } });

  const user = await prisma.user.findUnique({ where: { id: otp.userId } });
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role, email: user.email } });
}

async function register(req, res) {
  const { phone, name, email, password, role } = req.body;
  if (!phone || !password) return res.status(400).json({ error: 'Phone and password are required' });

  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) return res.status(400).json({ error: 'User already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { phone, name, email, passwordHash, role: role || 'customer', isVerified: false },
  });

  if (role === 'rider') {
    await prisma.rider.create({ data: { id: user.id } });
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.status(201).json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
}

async function login(req, res) {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ error: 'Phone and password are required' });

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !user.passwordHash) return res.status(400).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role, email: user.email } });
}

async function refreshToken(req, res) {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'Token required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });
    const newToken = jwt.sign({ userId: payload.userId, role: payload.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token: newToken });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { sendOtp, verifyOtp, register, login, refreshToken };
