# Bảng kiểm tra yêu cầu dự án Express MVC

## Bắt buộc

| # | Yêu cầu | Trạng thái | Ghi chú |
|---|---------|------------|---------|
| 1 | Sử dụng framework Express.js | ✅ | `package.json`: express ^5.2.1, `app.js` |
| 2 | Ngôn ngữ JavaScript (không TypeScript) | ✅ | Toàn bộ file `.js`, không có `.ts` |
| 3 | View template EJS | ✅ | `app.set('view engine', 'ejs')`, thư mục `src/views` |
| 4 | Lưu dữ liệu vào MongoDB | ✅ | Mongoose, `User.js`, `WaterLog.js`, kết nối trong `www.js` |
| 5 | Kiến trúc MVC | ✅ | `models/`, `views/`, `controllers/`, `routes/` |
| 6 | Services tách logic xử lý | ✅ | `authService.js`, `waterService.js` |
| 7 | Morgan để log | ✅ | `app.use(logger('dev'))` |
| 8 | Nodemon để dev | ✅ | `package.json` scripts: `"dev": "nodemon src/bin/www.js"` |
| 9 | Đăng nhập, cookie, JWT, bcrypt | ✅ | Auth routes, cookie-parser, jsonwebtoken, bcrypt trong User model |
| 10 | Git + .gitignore phù hợp | ✅ | `.gitignore` có node_modules, .env, logs, OS, IDE |
| 11 | **Joi để validate** | ✅ | `src/validators/authValidator.js`, `waterValidator.js`; dùng trong controller |
| 12 | Ảnh, tài liệu trong thư mục static | ✅ | `src/public/images`, `stylesheets`, `javascripts`; `express.static('src/public')` |
| 13 | View tách component, layout để tái sử dụng | ✅ | `views/layouts/main.ejs`, `views/components/header.ejs`; các view include header/layout |
| 14 | Dotenv quản lý biến bí mật | ✅ | `require('dotenv').config()` trong `app.js`, `www.js`; file `.env` |

## Cây thư mục

| Yêu cầu | Trạng thái | Ghi chú |
|---------|------------|---------|
| src/bin | ✅ | `www.js` |
| src/models | ✅ | `User.js`, `WaterLog.js` |
| src/controllers | ✅ | `authController.js`, `waterController.js` |
| src/views | ✅ | EJS + layouts, components |
| src/services | ✅ | `authService.js`, `waterService.js` |
| src/routes | ✅ | `authRoutes.js`, `waterRoutes.js` |
| src/helpers | ✅ | `jwtHelper.js`, `asyncHandler.js` |
| src/public | ✅ | stylesheets, images, javascripts |

*Dự án có thêm: `src/middlewares/`, `src/validators/` (hợp lệ, hỗ trợ MVC).*

## Tùy chọn

| # | Yêu cầu | Trạng thái | Ghi chú |
|---|---------|------------|---------|
| 1 | CSS framework Bootstrap hoặc Tailwind | ⚠️ Tùy chọn | Hiện dùng CSS thuần; có thể thêm Bootstrap/Tailwind CDN hoặc build vào `public` |

---

**Kết luận:** Dự án đáp ứng đầy đủ các yêu cầu bắt buộc. Đã bổ sung Joi validation cho đăng nhập, đăng ký và form thêm nước.
