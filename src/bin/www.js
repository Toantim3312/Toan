#!/usr/bin/env node
/**
 * Server bootstrap: load app, connect MongoDB, listen on PORT from .env
 */
require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../../app');
const http = require('http');

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/express_mvc';
app.set('port', port);

async function start() {
  // Must use mongodb:// or mongodb+srv://, never http://
  const uri = mongoUri.replace(/^https?:\/\//i, 'mongodb://');
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Đã kết nối MongoDB.');
  } catch (err) {
    console.error('Lỗi kết nối MongoDB:', err.message);
    process.exit(1);
  }

  // Create or sync default admin account (password from .env)
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  try {
    const User = require('../models/User');
    const existing = await User.findOne({ username: adminUsername }).select('+password');
    if (!existing) {
      await User.create({ username: adminUsername, password: adminPassword });
      console.log('Đã tạo tài khoản admin mặc định.');
    } else {
      existing.password = adminPassword;
      await existing.save();
      console.log('Đã đồng bộ mật khẩu tài khoản admin.');
    }
  } catch (err) {
    console.error('Không tạo/cập nhật được tài khoản admin:', err.message);
  }

  const server = http.createServer(app);
  server.listen(port, () => {
    console.log(`Server đang chạy tại http://localhost:${port}`);
  });
  server.on('error', (err) => {
    console.error('Lỗi server:', err);
    process.exit(1);
  });
}

start();
