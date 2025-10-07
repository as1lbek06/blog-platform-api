# Blog Platform API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
API JWT token-based authentication ishlatadi. Login qilgandan keyin olgan tokenni header'ga qo'ying:

```
Authorization: Bearer <your-jwt-token>
```

---

## Auth Endpoints

### 1. Register
**POST** `/auth/register`

Yangi foydalanuvchi ro'yxatdan o'tkazish.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Foydalanuvchi muvaffaqiyatli yaratildi",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

### 2. Login
**POST** `/auth/login`

Foydalanuvchi login qilish.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Muvaffaqiyatli login",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

### 3. Get Profile
**GET** `/auth/profile`

Foydalanuvchi profil ma'lumotlarini olish.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "bio": "User bio",
    "avatar": "avatar_url",
    "role": "user",
    "createdAt": "2025-10-07T12:00:00.000Z"
  }
}
```

### 4. Update Profile
**PUT** `/auth/profile`

Profil ma'lumotlarini yangilash.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "Updated Name",
  "bio": "Updated bio",
  "avatar": "new_avatar_url"
}
```

### 5. Change Password
**PUT** `/auth/change-password`

Parolni o'zgartirish.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

### 6. Logout
**POST** `/auth/logout`

Logout qilish.

**Headers:** `Authorization: Bearer <token>`

---

## Posts Endpoints

### 1. Get All Posts
**GET** `/posts`

Barcha postlarni olish (pagination bilan).

**Query Parameters:**
- `page` (optional): Sahifa raqami (default: 1)
- `limit` (optional): Sahifadagi postlar soni (default: 10)
- `category` (optional): Kategoriya bo'yicha filterlash
- `search` (optional): Qidiruv so'zi
- `author` (optional): Muallif ID'si bo'yicha filterlash

**Example:** `/posts?page=1&limit=5&category=Technology&search=nodejs`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "_id": "post_id",
        "title": "Post sarlavhasi",
        "slug": "post-sarlavhasi",
        "excerpt": "Post tavsifi",
        "content": "Post matni...",
        "category": "Technology",
        "tags": ["nodejs", "api"],
        "author": {
          "_id": "author_id",
          "name": "Author Name",
          "avatar": "avatar_url"
        },
        "likesCount": 5,
        "views": 100,
        "commentsCount": 3,
        "createdAt": "2025-10-07T12:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalPosts": 45,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 2. Get Post by Slug
**GET** `/posts/:slug`

Postni slug orqali olish.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "post_id",
    "title": "Post sarlavhasi",
    "slug": "post-sarlavhasi",
    "content": "To'liq post matni...",
    "excerpt": "Qisqa tavsif",
    "category": "Technology",
    "tags": ["nodejs", "mongodb"],
    "author": {
      "_id": "author_id",
      "name": "Author Name",
      "email": "author@example.com",
      "avatar": "avatar_url",
      "bio": "Author bio"
    },
    "likes": ["user_id1", "user_id2"],
    "likesCount": 2,
    "views": 150,
    "comments": [
      {
        "_id": "comment_id",
        "content": "Ajoyib post!",
        "author": {
          "_id": "commenter_id",
          "name": "Commenter Name",
          "avatar": "avatar_url"
        },
        "createdAt": "2025-10-07T12:00:00.000Z"
      }
    ],
    "commentsCount": 1,
    "readingTime": 5,
    "status": "published",
    "createdAt": "2025-10-07T12:00:00.000Z",
    "updatedAt": "2025-10-07T12:00:00.000Z"
  }
}
```

### 3. Get Post by ID
**GET** `/posts/id/:id`

Postni ID orqali olish.

### 4. Create Post
**POST** `/posts`

Yangi post yaratish.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Post sarlavhasi",
  "content": "Post to'liq matni...",
  "excerpt": "Qisqa tavsif",
  "category": "Technology",
  "tags": "nodejs,mongodb,api",
  "status": "published"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Post muvaffaqiyatli yaratildi",
  "data": {
    "_id": "new_post_id",
    "title": "Post sarlavhasi",
    "slug": "post-sarlavhasi",
    "content": "Post matni...",
    "author": {
      "_id": "author_id",
      "name": "Author Name"
    }
  }
}
```

### 5. Update Post
**PUT** `/posts/:id`

Postni yangilash.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Yangilangan sarlavha",
  "content": "Yangilangan matn...",
  "category": "Updated Category"
}
```

### 6. Delete Post
**DELETE** `/posts/:id`

Postni o'chirish.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Post muvaffaqiyatli o'chirildi"
}
```

### 7. Like/Unlike Post
**POST** `/posts/:id/like`

Postni like yoki unlike qilish.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Like holati o'zgartirildi",
  "data": {
    "likes": ["user_id1", "user_id2"],
    "likesCount": 2,
    "isLiked": true
  }
}
```

### 8. Add Comment
**POST** `/posts/:id/comments`

Postga comment qo'shish.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "content": "Bu juda yaxshi post!"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Comment muvaffaqiyatli qo'shildi",
  "data": {
    "_id": "comment_id",
    "content": "Bu juda yaxshi post!",
    "author": {
      "_id": "user_id",
      "name": "User Name",
      "avatar": "avatar_url"
    },
    "createdAt": "2025-10-07T12:00:00.000Z"
  }
}
```

### 9. Delete Comment
**DELETE** `/posts/:id/comments/:commentId`

Comment o'chirish.

**Headers:** `Authorization: Bearer <token>`

### 10. Get User Posts
**GET** `/posts/user/:userId`

Foydalanuvchining postlarini olish.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): Sahifa raqami
- `limit` (optional): Sahifadagi postlar soni

### 11. Get Categories
**GET** `/posts/categories`

Barcha kategoriyalar ro'yxati.

**Response (200):**
```json
{
  "success": true,
  "data": ["Technology", "Lifestyle", "Travel", "Food"]
}
```

### 12. Get Popular Posts
**GET** `/posts/popular`

Populyar postlar (ko'rishlar va like'lar bo'yicha).

**Query Parameters:**
- `limit` (optional): Postlar soni (default: 5)

---

## Utility Endpoints

### Health Check
**GET** `/health`

Server holatini tekshirish.

**Response (200):**
```json
{
  "success": true,
  "message": "Server ishlayapti",
  "timestamp": "2025-10-07T12:00:00.000Z",
  "uptime": 3600
}
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Validatsiya xatosi",
  "errors": [
    {
      "field": "email",
      "message": "Email format noto'g'ri"
    }
  ]
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Token talab qilinadi"
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "Ruxsat etilmagan"
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Ma'lumot topilmadi"
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "Server xatosi",
  "error": "Error details"
}
```

---

## Rate Limiting

- **General API**: 100 requests/15 minutes per IP
- **Auth endpoints**: 5 requests/15 minutes per IP
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation
- CORS protection
- Security headers with Helmet
- Rate limiting
- XSS protection
