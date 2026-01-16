// server/middlewares/auth.js - CORRECTED VERSION
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Token extract
      token = req.headers.authorization.split(' ')[1];
      
      // 2. Token verify
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // 3. User fetch
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }
      
      next(); // ✅ SUCCESS - Proceed
    } catch (error) {
      console.error('Token Error:', error.message);
      return res.status(401).json({ message: 'Invalid token' });
    }
  } else {
    // ❌ NO TOKEN या गलत format
    return res.status(401).json({ message: 'No token provided' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Admin access required' });
  }
};

module.exports = { protect, admin };

