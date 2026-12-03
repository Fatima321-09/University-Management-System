const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' ||
      !email.trim() || !password || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  try {
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!admin || !await admin.verifyPassword(password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      subject: String(admin._id),
      issuer: 'unimanager',
      audience: 'unimanager-admin',
      expiresIn: '8h',
    });
    return res.set('Cache-Control', 'no-store').json({ token });
  } catch {
    return res.status(500).json({ message: 'Unable to sign in. Please try again.' });
  }
});

module.exports = router;
