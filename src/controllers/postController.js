const Post = require('../models/Post');
const { validationResult } = require('express-validator');

// Barcha postlarni olish (pagination bilan)
const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const category = req.query.category;
    const search = req.query.search;
    const status = req.query.status || 'published';
    
    // Query filterlari
    let query = {};
    
    if (status && req.user?.role === 'admin') {
      query.status = status;
    } else {
      query.status = 'published';
    }
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    const total = await Post.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Bitta postni olish
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name email')
      .populate('comments.author', 'name');
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    // Agar post draft bo'lsa va foydalanuvchi muallif yoki admin bo'lmasa
    if (post.status === 'draft' && 
        (!req.user || (req.user.id !== post.author._id.toString() && req.user.role !== 'admin'))) {
      return res.status(403).json({
        success: false,
        message: 'Bu postga ruxsat yo\'q'
      });
    }
    
    // Ko'rishlar sonini oshirish
    await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Slug orqali post olish
const getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug })
      .populate('author', 'name email')
      .populate('comments.author', 'name');
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    // Agar post draft bo'lsa va foydalanuvchi muallif yoki admin bo'lmasa
    if (post.status === 'draft' && 
        (!req.user || (req.user.id !== post.author._id.toString() && req.user.role !== 'admin'))) {
      return res.status(403).json({
        success: false,
        message: 'Bu postga ruxsat yo\'q'
      });
    }
    
    // Ko'rishlar sonini oshirish
    await Post.findOneAndUpdate({ slug: req.params.slug }, { $inc: { views: 1 } });
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Get post by slug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Yangi post yaratish
const createPost = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validatsiya xatosi',
        errors: errors.array()
      });
    }
    
    const { title, content, excerpt, category, tags, status } = req.body;
    
    const post = new Post({
      title,
      content,
      excerpt,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      status: status || 'draft',
      author: req.user.id
    });
    
    await post.save();
    await post.populate('author', 'name email');
    
    res.status(201).json({
      success: true,
      message: 'Post muvaffaqiyatli yaratildi',
      data: post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Postni yangilash
const updatePost = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validatsiya xatosi',
        errors: errors.array()
      });
    }
    
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    // Faqat muallif yoki admin tahrirlash mumkin
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bu postni tahrirlashga ruxsat yo\'q'
      });
    }
    
    const { title, content, excerpt, category, tags, status } = req.body;
    
    // Agar title o'zgargan bo'lsa, slugni yangilash
    if (title && title !== post.title) {
      post.title = title;
      post.slug = undefined; // Model'da pre-save middleware yangi slug yaratadi
    }
    
    if (content) post.content = content;
    if (excerpt) post.excerpt = excerpt;
    if (category) post.category = category;
    if (tags) post.tags = tags.split(',').map(tag => tag.trim());
    if (status) post.status = status;
    
    post.updatedAt = new Date();
    
    await post.save();
    await post.populate('author', 'name email');
    
    res.json({
      success: true,
      message: 'Post muvaffaqiyatli yangilandi',
      data: post
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Postni o'chirish
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    // Faqat muallif yoki admin o'chirish mumkin
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bu postni o\'chirishga ruxsat yo\'q'
      });
    }
    
    await Post.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Post muvaffaqiyatli o\'chirildi'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Postni like qilish
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    const result = post.toggleLike(req.user.id);
    await post.save();
    
    res.json({
      success: true,
      message: result.liked ? 'Post like qilindi' : 'Like olib tashlandi',
      data: {
        likesCount: post.likes.length,
        liked: result.liked
      }
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Comment qo'shish
const addComment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validatsiya xatosi',
        errors: errors.array()
      });
    }
    
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    const { content } = req.body;
    
    const comment = post.addComment(req.user.id, content);
    await post.save();
    await post.populate('comments.author', 'name');
    
    // Yangi qo'shilgan commentni topish
    const newComment = post.comments.id(comment._id);
    
    res.status(201).json({
      success: true,
      message: 'Comment muvaffaqiyatli qo\'shildi',
      data: newComment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Comment o'chirish
const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post topilmadi'
      });
    }
    
    const comment = post.comments.id(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment topilmadi'
      });
    }
    
    // Faqat comment egasi yoki admin o'chirish mumkin
    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bu commentni o\'chirishga ruxsat yo\'q'
      });
    }
    
    post.comments.pull(req.params.commentId);
    await post.save();
    
    res.json({
      success: true,
      message: 'Comment muvaffaqiyatli o\'chirildi'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Foydalanuvchining postlari
const getUserPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const userId = req.params.userId || req.user.id;
    
    let query = { author: userId };
    
    // Agar boshqa foydalanuvchining postlarini ko'rayotgan bo'lsa, faqat published postlar
    if (userId !== req.user.id && req.user.role !== 'admin') {
      query.status = 'published';
    }
    
    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    const total = await Post.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Kategoriyalar ro'yxati
const getCategories = async (req, res) => {
  try {
    const categories = await Post.distinct('category', { status: 'published' });
    
    res.json({
      success: true,
      data: categories.filter(cat => cat) // null/undefined qiymatlarni olib tashlash
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

// Populyar postlar
const getPopularPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const posts = await Post.find({ status: 'published' })
      .populate('author', 'name')
      .sort({ views: -1, likes: -1 })
      .limit(limit)
      .select('title slug views likes createdAt author')
      .lean();
    
    res.json({
      success: true,
      data: posts
    });
  } catch (error) {
    console.error('Get popular posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi'
    });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  getUserPosts,
  getCategories,
  getPopularPosts
};
