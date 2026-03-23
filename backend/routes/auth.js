const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'gaonvote_secret_2025';
const JWT_EXPIRES = '7d';

// Generate fake OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Sign JWT token
const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, mobile, village } = req.body;

    if (!name || !mobile || !village) {
      return res.status(400).json({ success: false, message: 'Sabhi fields bharna zaroori hai' });
    }

    const exists = await User.findOne({ mobile });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Yeh mobile number pehle se registered hai' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    const user = await User.create({
      name,
      mobile,
      village,
      otp: { code: otp, expiresAt }
    });

    // FAKE OTP - console me print hoga
    console.log(`\n🔐 ============================================`);
    console.log(`📱 OTP for ${name} (${mobile}): ${otp}`);
    console.log(`⏰ Valid for 10 minutes`);
    console.log(`==============================================\n`);

    res.status(201).json({
      success: true,
      message: `OTP bheja gaya (console dekhen): ${otp}`,
      userId: user._id,
      // In production, OTP console me hi rahega. Demo ke liye response me bhi de rahe hain
      otp: otp // DEMO ONLY - production me remove karein
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila' });

    if (!user.otp || !user.otp.code) {
      return res.status(400).json({ success: false, message: 'OTP request nahi mili' });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(400).json({ success: false, message: 'OTP expire ho gaya, dobara try karein' });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Galat OTP hai' });
    }

    // OTP clear karo
    user.otp = undefined;
    await user.save();

    const token = signToken(user._id);

    res.json({
      success: true,
      message: 'OTP verify ho gaya! Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        village: user.village,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        hasVoted: user.hasVoted
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/send-otp (login ke liye)
router.post('/send-otp', async (req, res) => {
  try {
    const { mobile } = req.body;

    const user = await User.findOne({ mobile });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Yeh mobile number registered nahi hai' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Admin alag se login kare' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = { code: otp, expiresAt };
    await user.save();

    console.log(`\n🔐 ============================================`);
    console.log(`📱 Login OTP for ${user.name} (${mobile}): ${otp}`);
    console.log(`⏰ Valid for 10 minutes`);
    console.log(`==============================================\n`);

    res.json({
      success: true,
      message: 'OTP bheja gaya',
      userId: user._id,
      otp: otp // DEMO ONLY
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/login-verify
router.post('/login-verify', async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila' });

    if (!user.otp || user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Galat OTP' });
    }

    if (new Date() > user.otp.expiresAt) {
      return res.status(400).json({ success: false, message: 'OTP expire ho gaya' });
    }

    user.otp = undefined;
    await user.save();

    const token = signToken(user._id);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        village: user.village,
        role: user.role,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        hasVoted: user.hasVoted
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
  try {
    const { mobile, password } = req.body;

    const user = await User.findOne({ mobile, role: 'admin' }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Admin credentials galat hain' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Password galat hai' });
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
