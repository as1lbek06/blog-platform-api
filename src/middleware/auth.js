const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

// JWT token tekshirish
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token topilmadi. Authorization header da Bearer token yuborilishi kerak'
      });
    }

    const token = authHeader.substring(7); // "Bearer " dan keyin
    
    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Token yaroqsiz - foydalanuvchi topilmadi'
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Hisobingiz faol emas'
        });
      }

      req.user = user;
      next();
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Token yaroqsiz yoki muddati tugagan'
      });
    }
    
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Autentifikatsiya xatosi'
    });
  }
};

// Optional auth - token mavjud bo'lsa tekshiradi, yo'q bo'lsa davom etadi
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      try {
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (user && user.isActive) {
          req.user = user;
        }
      } catch (jwtError) {
        // Token yaroqsiz bo'lsa ham davom etamiz
      }
    }
    
    next();
  } catch (error) {
    next();
  }
};

// Admin huquqini tekshirish
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Tizimga kirilmagan'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin huquqi talab qilinadi'
    });
  }

  next();
};

// Post egasini tekshirish
const requireOwnership = (model = 'Post') => {
  return async (req, res, next) => {
    try {
      const Model = require(`../models/${model}`);
      const resourceId = req.params.id;
      
      const resource = await Model.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${model} topilmadi`
        });
      }

      // Admin barcha resurslarni boshqarishi mumkin
      if (req.user.role === 'admin') {
        req.resource = resource;
        return next();
      }

      // Oddiy foydalanuvchi faqat o'z resurslarini boshqarishi mumkin
      if (resource.author.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Sizda bu amalni bajarish huquqi yo\'q'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Huquqlarni tekshirishda xatolik'
      });
    }
  };
};

module.exports = {
  authenticate,
  optionalAuth,
  requireAdmin,
  requireOwnership
};
