const mongoose = require('mongoose');
const slugify = require('slugify');

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Komment matni majburiy'],
    trim: true,
    maxlength: [1000, 'Komment maksimum 1000 belgi bo\'lishi mumkin']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Sarlavha majburiy'],
    trim: true,
    maxlength: [200, 'Sarlavha maksimum 200 belgi bo\'lishi mumkin']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  content: {
    type: String,
    required: [true, 'Maqola matni majburiy'],
    minlength: [50, 'Maqola kamida 50 belgi bo\'lishi kerak']
  },
  excerpt: {
    type: String,
    maxlength: [500, 'Qisqacha tavsif maksimum 500 belgi bo\'lishi mumkin']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Kategoriya majburiy'],
    enum: [
      'texnologiya',
      'dasturlash', 
      'hayot-uslubi',
      'talim',
      'sport',
      'sayohat',
      'ovqat',
      'moda',
      'biznes',
      'soglik',
      'boshqa'
    ]
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [30, 'Tag maksimum 30 belgi bo\'lishi mumkin']
  }],
  featuredImage: {
    url: {
      type: String,
      default: ''
    },
    alt: {
      type: String,
      default: ''
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishedAt: {
    type: Date,
    default: null
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [commentSchema],
  readingTime: {
    type: Number, // daqiqalarda
    default: 1
  },
  seoMeta: {
    description: {
      type: String,
      maxlength: [160, 'SEO description maksimum 160 belgi bo\'lishi mumkin']
    },
    keywords: [{
      type: String,
      trim: true,
      lowercase: true
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual fields
postSchema.virtual('likesCount').get(function() {
  return this.likes.length;
});

postSchema.virtual('commentsCount').get(function() {
  return this.comments.length;
});

postSchema.virtual('isPublished').get(function() {
  return this.status === 'published';
});

// Indexes
postSchema.index({ slug: 1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ category: 1, status: 1 });
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Middleware
postSchema.pre('save', function(next) {
  // Slug yaratish
  if (this.isModified('title') && !this.slug) {
    this.slug = slugify(this.title, {
      lower: true,
      strict: true,
      locale: 'en'
    }) + '-' + Date.now();
  }
  
  // O'qish vaqtini hisoblash (200 so'z/daqiqa)
  if (this.isModified('content')) {
    const wordsCount = this.content.split(/\s+/).length;
    this.readingTime = Math.ceil(wordsCount / 200) || 1;
  }
  
  // Excerpt yaratish
  if (this.isModified('content') && !this.excerpt) {
    this.excerpt = this.content.substring(0, 200).replace(/<[^>]*>/g, '') + '...';
  }
  
  // Publish sanasini belgilash
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Methods
postSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

postSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.findIndex(like => like.user.toString() === userId.toString());
  
  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push({ user: userId });
  }
  
  return this.save();
};

postSchema.methods.addComment = function(userId, content) {
  this.comments.push({
    content,
    author: userId
  });
  return this.save();
};

postSchema.methods.updateComment = function(commentId, content) {
  const comment = this.comments.id(commentId);
  if (comment) {
    comment.content = content;
    comment.isEdited = true;
    comment.editedAt = new Date();
  }
  return this.save();
};

postSchema.methods.deleteComment = function(commentId) {
  this.comments.pull(commentId);
  return this.save();
};

postSchema.methods.publish = function() {
  this.status = 'published';
  this.publishedAt = new Date();
  return this.save();
};

postSchema.methods.unpublish = function() {
  this.status = 'draft';
  this.publishedAt = null;
  return this.save();
};

module.exports = mongoose.model('Post', postSchema);
