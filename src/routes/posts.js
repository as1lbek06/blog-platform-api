const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate, optionalAuth, requireOwnership } = require('../middleware/auth');
const { 
  validatePost, 
  validateComment,
  handleValidationErrors 
} = require('../middleware/validation');

// Barcha postlar - public (pagination va filterlash bilan)
router.get('/', optionalAuth, postController.getAllPosts);

// Kategoriyalar ro'yxati - public
router.get('/categories', postController.getCategories);

// Populyar postlar - public
router.get('/popular', postController.getPopularPosts);

// Foydalanuvchining postlari
router.get('/user/:userId?', authenticate, postController.getUserPosts);

// Bitta postni ID orqali olish
router.get('/id/:id', optionalAuth, postController.getPostById);

// Bitta postni slug orqali olish - public
router.get('/:slug', optionalAuth, postController.getPostBySlug);

// Yangi post yaratish - faqat authenticated foydalanuvchilar
router.post('/', [
  authenticate,
  validatePost,
  handleValidationErrors
], postController.createPost);

// Postni yangilash - faqat muallif yoki admin
router.put('/:id', [
  authenticate,
  validatePost,
  handleValidationErrors
], postController.updatePost);

// Postni o'chirish - faqat muallif yoki admin
router.delete('/:id', authenticate, postController.deletePost);

// Postni like qilish - faqat authenticated foydalanuvchilar
router.post('/:id/like', authenticate, postController.toggleLike);

// Comment qo'shish - faqat authenticated foydalanuvchilar
router.post('/:id/comments', [
  authenticate,
  validateComment,
  handleValidationErrors
], postController.addComment);

// Comment o'chirish - faqat comment egasi yoki admin
router.delete('/:id/comments/:commentId', authenticate, postController.deleteComment);

module.exports = router;
