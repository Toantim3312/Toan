/**
 * Auth service - login/register logic, delegates to User model and jwtHelper
 */
const User = require('../models/User');
const jwtHelper = require('../helpers/jwtHelper');

/**
 * Register new user
 * @param {string} username
 * @param {string} password
 * @returns {{ user: Object, token: string }}
 */
async function register(username, password) {
  const existing = await User.findOne({ username });
  if (existing) {
    const err = new Error('Tên đăng nhập đã tồn tại');
    err.code = 'USER_EXISTS';
    throw err;
  }
  const user = await User.create({ username, password });
  const token = jwtHelper.sign({ userId: user._id.toString(), username: user.username });
  return { user: { _id: user._id, username: user.username }, token };
}

/**
 * Login user, return JWT
 * @param {string} username
 * @param {string} password
 * @returns {{ user: Object, token: string }}
 */
async function login(username, password) {
  const user = await User.findOne({ username }).select('+password');
  if (!user) {
    const err = new Error('Tên đăng nhập hoặc mật khẩu không đúng');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const valid = await user.comparePassword(password);
  if (!valid) {
    const err = new Error('Tên đăng nhập hoặc mật khẩu không đúng');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const token = jwtHelper.sign({ userId: user._id.toString(), username: user.username });
  return { user: { _id: user._id, username: user.username }, token };
}

module.exports = { register, login };
