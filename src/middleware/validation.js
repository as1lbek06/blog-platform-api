const { body, param, query, validationResult } = require('express-validator');

// Validation xatolarini qaytarish
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Ma\'lumotlarda xatolik bor',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
        value: err.value
      }))
    });
  }
  
  next();
};

// User validation rules
const validateUserRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Ism majburiy')
    .isLength({ max: 50 })
    .withMessage('Ism maksimum 50 belgi bo\'lishi mumkin'),
    
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Familiya majburiy')
    .isLength({ max: 50 })
    .withMessage('Familiya maksimum 50 belgi bo\'lishi mumkin'),
    
  body('username')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Username majburiy')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username 3-30 belgi orasida bo\'lishi kerak')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username faqat harflar, raqamlar va _ belgilarini o\'z ichiga olishi mumkin'),
    
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Yaroqli email kiriting')
    .normalizeEmail(),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('Parol kamida 6 belgi bo\'lishi kerak')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Parol kamida bitta kichik harf, bitta katta harf va bitta raqam o\'z ichiga olishi kerak'),
    
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio maksimum 500 belgi bo\'lishi mumkin')
];

const validateUserLogin = [
  body('identifier')
    .trim()
    .notEmpty()
    .withMessage('Username yoki email majburiy'),
    
  body('password')
    .notEmpty()
    .withMessage('Parol majburiy')
];

const validateUserUpdate = [
  body('firstName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Ism bo\'sh bo\'lishi mumkin emas')
    .isLength({ max: 50 })
    .withMessage('Ism maksimum 50 belgi bo\'lishi mumkin'),
    
  body('lastName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Familiya bo\'sh bo\'lishi mumkin emas')
    .isLength({ max: 50 })
    .withMessage('Familiya maksimum 50 belgi bo\'lishi mumkin'),
    
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio maksimum 500 belgi bo\'lishi mumkin'),
    
  body('currentPassword')
    .optional()
    .notEmpty()
    .withMessage('Joriy parol bo\'sh bo\'lishi mumkin emas'),
    
  body('newPassword')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Yangi parol kamida 6 belgi bo\'lishi kerak')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Yangi parol kamida bitta kichik harf, bitta katta harf va bitta raqam o\'z ichiga olishi kerak')
];

// Post validation rules
const validatePost = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Sarlavha majburiy')
    .isLength({ max: 200 })
    .withMessage('Sarlavha maksimum 200 belgi bo\'lishi mumkin'),
    
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Maqola matni majburiy')
    .isLength({ min: 50 })
    .withMessage('Maqola kamida 50 belgi bo\'lishi kerak'),
    
  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Qisqacha tavsif maksimum 500 belgi bo\'lishi mumkin'),
    
  body('category')
    .notEmpty()
    .withMessage('Kategoriya majburiy')
    .isIn(['texnologiya', 'dasturlash', 'hayot-uslubi', 'talim', 'sport', 'sayohat', 'ovqat', 'moda', 'biznes', 'soglik', 'boshqa'])
    .withMessage('Yaroqsiz kategoriya'),
    
  body('tags')
    .optional()
    .isArray()
    .withMessage('Taglar array formatida bo\'lishi kerak'),
    
  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Har bir tag maksimum 30 belgi bo\'lishi mumkin'),
    
  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Status faqat draft yoki published bo\'lishi mumkin'),
    
  body('featuredImage.url')
    .optional()
    .isURL()
    .withMessage('Rasm URL yaroqli bo\'lishi kerak'),
    
  body('featuredImage.alt')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Rasm tavsifi maksimum 100 belgi bo\'lishi mumkin')
];

const validateComment = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Komment matni majburiy')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Komment 1-1000 belgi orasida bo\'lishi kerak')
];

// Parameter validation
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Yaroqsiz ID format')
];

const validateSlug = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Slug majburiy')
    .isLength({ min: 1, max: 200 })
    .withMessage('Slug 1-200 belgi orasida bo\'lishi kerak')
];

// Query validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Sahifa raqami 1 dan katta bo\'lishi kerak'),
    
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit 1-100 orasida bo\'lishi kerak'),
    
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'title', '-title', 'views', '-views'])
    .withMessage('Yaroqsiz sort parametr')
];

const validateSearch = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Qidiruv so\'zi 1-100 belgi orasida bo\'lishi kerak'),
    
  query('category')
    .optional()
    .isIn(['texnologiya', 'dasturlash', 'hayot-uslubi', 'talim', 'sport', 'sayohat', 'ovqat', 'moda', 'biznes', 'soglik', 'boshqa'])
    .withMessage('Yaroqsiz kategoriya'),
    
  query('tags')
    .optional()
    .isArray()
    .withMessage('Tags array formatida bo\'lishi kerak')
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validatePost,
  validateComment,
  validateObjectId,
  validateSlug,
  validatePagination,
  validateSearch
};
