const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Ism majburiy'],
    trim: true,
    maxlength: [50, 'Ism maksimum 50 belgi bo\'lishi mumkin']
  },
  lastName: {
    type: String,
    required: [true, 'Familiya majburiy'],
    trim: true,
    maxlength: [50, 'Familiya maksimum 50 belgi bo\'lishi mumkin']
  },
  username: {
    type: String,
    required: [true, 'Username majburiy'],
    unique: true,
    trim: true,
    lowercase: true,
    minlength: [3, 'Username kamida 3 belgi bo\'lishi kerak'],
    maxlength: [30, 'Username maksimum 30 belgi bo\'lishi mumkin'],
    match: [/^[a-zA-Z0-9_]+$/, 'Username faqat harflar, raqamlar va _ belgilarini o\'z ichiga olishi mumkin']
  },
  email: {
    type: String,
    required: [true, 'Email majburiy'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Yaroqli email kiriting']
  },
  password: {
    type: String,
    required: [true, 'Parol majburiy'],
    minlength: [6, 'Parol kamida 6 belgi bo\'lishi kerak'],
    select: false // Default query da parolni qaytarmaydi
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio maksimum 500 belgi bo\'lishi mumkin'],
    default: ''
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: true // Email verification uchun
  },
  lastLogin: {
    type: Date,
    default: null
  },
  refreshToken: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual fields
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('postsCount', {
  ref: 'Post',
  localField: '_id',
  foreignField: 'author',
  count: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ createdAt: -1 });

// Middleware - parolni hash qilish
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Parolni tekshirish
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// JSON format da parolni yashirish
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.refreshToken;
  delete userObject.__v;
  return userObject;
};

// Oxirgi login vaqtini yangilash
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

module.exports = mongoose.model('User', userSchema);
