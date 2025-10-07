const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

// Foydalanuvchini ro'yxatdan o'tkazish
const register = async (req, res) => {
  try {
    const { firstName, lastName, username, email, password, bio } = req.body;

    // Foydalanuvchi mavjudligini tekshirish
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      return res.status(400).json({
        success: false,
        message: `Bu ${field === 'email' ? 'email' : 'username'} allaqachon ishlatilmoqda`
      });
    }

    // Yangi foydalanuvchi yaratish
    const user = new User({
      firstName,
      lastName,
      username,
      email,
      password,
      bio: bio || ''
    });

    await user.save();

    // JWT token yaratish
    const token = generateToken({ userId: user._id });

    // Login vaqtini yangilash
    await user.updateLastLogin();

    res.status(201).json({
      success: true,
      message: 'Ro\'yxatdan o\'tish muvaffaqiyatli',
      data: {
        user: user.toJSON(),
        token
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Ro\'yxatdan o\'tishda xatolik yuz berdi'
    });
  }
};

// Tizimga kirish
const login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // Foydalanuvchini topish (email yoki username bo'yicha)
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: identifier.toLowerCase() }
      ]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Login ma\'lumotlari noto\'g\'ri'
      });
    }

    // Parolni tekshirish
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Login ma\'lumotlari noto\'g\'ri'
      });
    }

    // Hisob faolligini tekshirish
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Hisobingiz faol emas. Administrator bilan bog\'laning'
      });
    }

    // JWT token yaratish
    const token = generateToken({ userId: user._id });

    // Login vaqtini yangilash
    await user.updateLastLogin();

    // Parolni response dan olib tashlash
    const userResponse = user.toJSON();

    res.json({
      success: true,
      message: 'Tizimga kirish muvaffaqiyatli',
      data: {
        user: userResponse,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Tizimga kirishda xatolik yuz berdi'
    });
  }
};

// Joriy foydalanuvchi ma'lumotlarini olish
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('postsCount');
    
    res.json({
      success: true,
      data: {
        user: user.toJSON()
      }
    });

  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Foydalanuvchi ma\'lumotlarini olishda xatolik'
    });
  }
};

// Profilni yangilash
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    // Asosiy ma'lumotlarni yangilash
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (bio !== undefined) user.bio = bio;

    // Parolni yangilash
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Yangi parol o\'rnatish uchun joriy parolni kiriting'
        });
      }

      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      
      if (!isCurrentPasswordValid) {
        return res.status(400).json({
          success: false,
          message: 'Joriy parol noto\'g\'ri'
        });
      }

      user.password = newPassword;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profil muvaffaqiyatli yangilandi',
      data: {
        user: user.toJSON()
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Profilni yangilashda xatolik yuz berdi'
    });
  }
};

// Parolni o'zgartirish
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    // Joriy parolni tekshirish
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Joriy parol noto\'g\'ri'
      });
    }

    // Yangi parolni o'rnatish
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Parol muvaffaqiyatli o\'zgartirildi'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Parolni o\'zgartirishda xatolik yuz berdi'
    });
  }
};

// Hisobni o'chirish
const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    // Parolni tekshirish
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Parol noto\'g\'ri'
      });
    }

    // Hisobni faolsizlashtirish (to'liq o'chirish o'rniga)
    user.isActive = false;
    user.email = `deleted_${Date.now()}_${user.email}`;
    user.username = `deleted_${Date.now()}_${user.username}`;
    await user.save();

    res.json({
      success: true,
      message: 'Hisob muvaffaqiyatli o\'chirildi'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Hisobni o\'chirishda xatolik yuz berdi'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount
};
