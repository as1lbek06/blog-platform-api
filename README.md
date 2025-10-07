# Blog Platform Backend API

Node.js va MongoDB bilan yaratilgan zamonaviy blog platformasi uchun REST API.

## Xususiyatlar

### 🔐 Autentifikatsiya
- JWT token-based autentifikatsiya
- Foydalanuvchi ro'yxatdan o'tish va login
- Profil boshqaruvi
- Parol o'zgartirish va tiklash
- Email tasdiqlash

### 📝 Blog Funksiyalari
- Post yaratish, tahrirlash va o'chirish
- Comment tizimi
- Like/Unlike funksiyasi
- Kategoriyalar
- Tag tizimi
- Slug orqali post olish
- Qidiruv va filterlash
- Pagination

### 🛡️ Xavfsizlik
- bcryptjs bilan parol shifrlash
- Helmet.js xavfsizlik sarlavhalari
- CORS sozlamalari
- Rate limiting
- Input validation

### 🚀 Optimizatsiya
- Response compression
- Database indekslash
- Pagination
- Caching imkoniyatlari

## O'rnatish

### 1. Repository klonlash:
```bash
git clone <repository-url>
cd blog-backend
```

### 2. Dependencies o'rnatish:
```bash
npm install
```

### 3. Environment variables sozlash:
`.env.example` faylini `.env` ga nusxalang va qiymatlarni o'zgartiring:

```bash
cp .env.example .env
```

`.env` faylida quyidagi o'zgaruvchilarni sozlang:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/blog_platform

# JWT (MUHIM: Production'da bu qiymatlarni o'zgartiring!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-change-this-in-production

# Server
PORT=5000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000
```

### 4. MongoDB ishga tushirish:
```bash
# Ubuntu/Debian
sudo systemctl start mongod

# macOS (Homebrew)
brew services start mongodb-community

# yoki Docker bilan
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 5. Serverni ishga tushirish:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server `http://localhost:5000` da ishlay boshlaydi.

## API Endpoints

### Auth Endpoints
- `POST /api/auth/register` - Ro'yxatdan o'tish
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Profil ma'lumotlari
- `PUT /api/auth/profile` - Profil yangilash
- `PUT /api/auth/change-password` - Parol o'zgartirish
- `DELETE /api/auth/account` - Hisobni o'chirish

### Post Endpoints
- `GET /api/posts` - Barcha postlar (pagination bilan)
- `GET /api/posts/:slug` - Bitta post (slug orqali)
- `POST /api/posts` - Yangi post yaratish
- `PUT /api/posts/:id` - Post yangilash
- `DELETE /api/posts/:id` - Post o'chirish
- `POST /api/posts/:id/like` - Post like/unlike
- `POST /api/posts/:id/comments` - Comment qo'shish
- `DELETE /api/posts/:id/comments/:commentId` - Comment o'chirish
- `GET /api/posts/categories` - Kategoriyalar ro'yxati
- `GET /api/posts/popular` - Populyar postlar

## Loyiha Strukturasi

```
blog-backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Auth API logic
│   │   └── postController.js    # Post API logic
│   ├── middleware/
│   │   ├── auth.js             # JWT middleware
│   │   └── validation.js       # Input validation
│   ├── models/
│   │   ├── User.js             # User schema
│   │   └── Post.js             # Post schema
│   ├── routes/
│   │   ├── auth.js             # Auth routes
│   │   └── posts.js            # Post routes
│   ├── utils/
│   │   └── jwt.js              # JWT utilities
│   └── server.js               # Main server file
├── .env                        # Environment variables
├── package.json               # Dependencies
└── README.md                  # Bu fayl
```

## Foydalanish Misollari

### Ro'yxatdan o'tish
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

### Post yaratish
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Mening birinchi postim",
    "content": "Bu yerda post matni...",
    "excerpt": "Qisqa tavsif",
    "category": "Technology",
    "tags": "nodejs,mongodb,api"
  }'
```

## Postman Collection

API'ni test qilish uchun tayyor Postman kolleksiyasi mavjud:

### Import qilish:
1. **Postman Collection:** `Blog-Platform-API.postman_collection.json` faylini Postman'ga import qiling
2. **Environment:** `Blog-Platform.postman_environment.json` faylini ham import qiling

### Kolleksiya tarkibi:
- **Auth endpoints:** Register, Login, Profile boshqaruvi
- **Post endpoints:** CRUD operatsiyalar, Like/Comment
- **Utility endpoints:** Categories, Popular posts, Health check
- **Auto variables:** Token va ID'lar avtomatik saqlanadi

### Test ketma-ketligi:
1. **Health Check** - Server holatini tekshirish
2. **Register** - Yangi foydalanuvchi yaratish  
3. **Login** - Token olish (avtomatik environment'ga saqlanadi)
4. **Create Post** - Yangi post yaratish
5. **Boshqa operatsiyalar** - Like, Comment, Update, Delete

### Environment Variables:
- `baseUrl`: http://localhost:5000
- `token`: JWT token (login'dan keyin avtomatik)
- `userId`: Foydalanuvchi ID
- `postId`: Post ID
- `commentId`: Comment ID

## cURL Misollari

Agar Postman yo'q bo'lsa, quyidagi cURL commandlar bilan test qilish mumkin:

### Health Check
```bash
curl http://localhost:5000/health
```

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "securepassword123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "securepassword123"
  }'
```

### Create Post (TOKEN bilan)
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Post",
    "content": "Bu test post matni",
    "excerpt": "Test excerpt",
    "category": "Technology",
    "tags": "test,api"
  }'
```

### Get All Posts
```bash
curl http://localhost:5000/api/posts?page=1&limit=10
```

## Test

Testlarni ishga tushirish:
```bash
npm test
```

Development rejimida testlar:
```bash
npm run test:watch
```

## Litsenziya

MIT License

## Git Repository

### GitHub'ga yuklash:

1. **GitHub'da yangi repository yarating**
2. **Local git init:**
```bash
git init
git add .
git commit -m "Initial commit: Blog Platform API"
git branch -M main
git remote add origin https://github.com/your-username/blog-platform-api.git
git push -u origin main
```

### Environment Variables
`.env` fayli GitHub'ga yuklanmaydi (gitignore'da). 
Production'da `.env.example` dan nusxa olib, haqiqiy qiymatlar kiriting.

### Production Deployment

**Heroku:**
```bash
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your-mongodb-connection-string
heroku config:set JWT_SECRET=your-production-jwt-secret
git push heroku main
```

**Railway:**
```bash
railway login
railway new
railway add
railway deploy
```

**DigitalOcean/AWS:**
- `.env` faylini server'ga nusxalang
- `npm install --production`
- PM2 bilan ishga tushiring: `pm2 start src/server.js`

## Muallif

Blog Platform Development Team

---

### Qo'shimcha Xususiyatlar (Kelajakda)

- [ ] File upload funksiyasi
- [ ] Email notifications
- [ ] Advanced search
- [ ] Post scheduling
- [ ] User roles va permissions
- [ ] Admin panel
- [ ] Analytics
- [ ] Social media integration
- [ ] SEO optimizations
- [ ] Caching with Redis
