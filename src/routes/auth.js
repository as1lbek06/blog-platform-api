const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { 
  validateUserRegistration, 
  validateUserLogin, 
  validatePasswordChange,
  validateProfileUpdate,
  handleValidationErrors 
} = require('../middleware/validation');

// Ro'yxatdan o'tish
router.post('/register', [
  validateUserRegistration,
  handleValidationErrors
], authController.register);

// Login
router.post('/login', [
  validateUserLogin,
  handleValidationErrors
], authController.login);

// Tokenni yangilash
router.post('/refresh', authController.refreshToken);

// Logout
router.post('/logout', authenticate, authController.logout);

// Profil ma'lumotlarini olish
router.get('/profile', authenticate, authController.getProfile);

// Profil ma'lumotlarini yangilash
router.put('/profile', [
  authenticate,
  validateProfileUpdate,
  handleValidationErrors
], authController.updateProfile);

// Parolni o'zgartirish
router.put('/change-password', [
  authenticate,
  validatePasswordChange,
  handleValidationErrors
], authController.changePassword);

// Hisobni o'chirish
router.delete('/account', authenticate, authController.deleteAccount);

// Parolni tiklash uchun email yuborish
router.post('/forgot-password', authController.forgotPassword);

// Parolni tiklash
router.post('/reset-password', authController.resetPassword);

// Email tasdiqlash
router.get('/verify-email', authController.verifyEmail);

// Email tasdiqlash uchun qayta yuborish
router.post('/resend-verification', authenticate, authController.resendVerification);

// Token tekshirish
router.get('/verify-token', optionalAuth, (req, res) => {
  res.json({
    success: true,
    valid: !!req.user,
    user: req.user || null
  });
});

module.exports = router;
