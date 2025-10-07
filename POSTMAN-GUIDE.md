# Postman Collection - Qo'llanma

## 🚀 Import qilish

1. **Postman** dasturini oching
2. **Import** tugmasini bosing
3. Quyidagi fayllarni import qiling:
   - `Blog-Platform-API.postman_collection.json`
   - `Blog-Platform.postman_environment.json`

## 🔧 Environment sozlash

1. Postman'da **Environments** bo'limiga o'ting
2. **Blog Platform Environment** ni tanlang
3. `baseUrl` ni tekshiring: `http://localhost:5000`

## ✅ Test ketma-ketligi

### 1. Serverni ishga tushiring
```bash
cd blog-backend
npm run dev
```

### 2. Postman'da test qiling:

#### A. Health Check
- **Collection**: Blog Platform API > Health Check
- **Natija**: Server ishlayotganini tasdiqlaydi

#### B. Foydalanuvchi yaratish
- **Request**: Auth > Register
- **Ma'lumotlar**: name, email, password
- **Natija**: Token avtomatik environment'ga saqlanadi

#### C. Login
- **Request**: Auth > Login  
- **Ma'lumotlar**: email, password
- **Natija**: Yangi token olasiz

#### D. Post yaratish
- **Request**: Posts > Create Post
- **Shart**: Login qilgan bo'lishingiz kerak
- **Natija**: PostId avtomatik saqlanadi

#### E. Boshqa operatsiyalar
- Get All Posts
- Get Post by Slug
- Like Post
- Add Comment
- Update Post
- Delete Post

## 🎯 Muhim xususiyatlar

### Auto Variables
Quyidagi o'zgaruvchilar avtomatik yangilanadi:
- `token` - Login'dan keyin
- `userId` - Register/Login'dan keyin  
- `postId` - Post yaratgandan keyin
- `commentId` - Comment qo'shgandan keyin

### Test Scripts
Har bir request'da test script'lar ishlaydi:
- Response status tekshirish
- Ma'lumotlarni environment'ga saqlash
- Xatoliklarni console'da ko'rsatish

## 🔍 Debugging

### Agar xato bo'lsa:
1. **Console** tab'ini oching (Postman pastki qismi)
2. **Network** tab'ida request/response'ni ko'ring
3. **Environment** tab'ida variables tekshiring

### Umumiy muammolar:
- `baseUrl` noto'g'ri - Environment'da to'g'rilang
- Token yo'q - Login qiling
- Server ishlamayapti - Terminal'da `npm run dev` ishga tushiring

## 📋 Response misollari

### Muvaffaqiyatli login:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": {
    "user": {
      "_id": "671234567890",
      "name": "Test User",
      "email": "test@example.com"
    }
  }
}
```

### Post yaratish:
```json
{
  "success": true,
  "message": "Post muvaffaqiyatli yaratildi",
  "data": {
    "_id": "671234567891",
    "title": "Test Post",
    "slug": "test-post",
    "author": {
      "_id": "671234567890",
      "name": "Test User"
    }
  }
}
```

## 🎨 Postman Tips

### 1. Pre-request Scripts
Ba'zi request'larda login token tekshiriladi:
```javascript
if (!pm.environment.get("token")) {
    throw new Error("Avval login qiling!");
}
```

### 2. Tests
Response'dan ma'lumot olish:
```javascript
if (pm.response.code === 200) {
    const responseJson = pm.response.json();
    pm.environment.set("postId", responseJson.data._id);
}
```

### 3. Variables
Environment variables ishlatish:
- `{{baseUrl}}` - Base URL
- `{{token}}` - JWT Token
- `{{postId}}` - Post ID

## 🔄 Workflow misoli

1. **Health Check** ✅
2. **Register** → Token olinadi ✅
3. **Get Profile** → User ma'lumotlari ✅
4. **Create Post** → Post ID olinadi ✅
5. **Get All Posts** → Postlar ro'yxati ✅
6. **Like Post** → Like qo'shiladi ✅
7. **Add Comment** → Comment ID olinadi ✅
8. **Update Post** → Post yangilanadi ✅
9. **Delete Comment** → Comment o'chiriladi ✅
10. **Delete Post** → Post o'chiriladi ✅

Bu ketma-ketlikni kuzatib, API'ning barcha funksiyalarini test qila olasiz! 🎉
