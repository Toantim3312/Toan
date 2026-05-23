/**
 * Auth controller - HTTP handlers for login/register, uses authService
 */
const authService = require('../services/authService');
const jwtHelper = require('../helpers/jwtHelper');
const { validateLogin, validateRegister } = require('../validators/authValidator');

const COOKIE_OPTIONS = { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 }; // 7 days

/**
 * GET /login - render login page
 */
function getLogin(req, res) {
  res.render('login', { title: 'Đăng nhập', error: null });
}

/**
 * GET /register - render register page
 */
function getRegister(req, res) {
  res.render('register', { title: 'Đăng ký', error: null });
}

/**
 * POST /login - login and set JWT cookie, redirect home
 */
async function postLogin(req, res) {
  try {
    const { error, value } = validateLogin(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return res.render('login', { title: 'Đăng nhập', error: msg });
    }
    const { user, token } = await authService.login(value.username, value.password);
    res.cookie('token', token, COOKIE_OPTIONS);
    res.redirect('/');
  } catch (err) {
    const message = err.code === 'INVALID_CREDENTIALS' ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại.';
    res.render('login', { title: 'Đăng nhập', error: message });
  }
}

/**
 * POST /register - register and set JWT cookie, redirect home; on error render register page
 */
async function postRegister(req, res) {
  try {
    const { error, value } = validateRegister(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return res.render('register', { title: 'Đăng ký', error: msg });
    }
    const { user, token } = await authService.register(value.username, value.password);
    res.cookie('token', token, COOKIE_OPTIONS);
    return res.redirect('/');
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Lỗi đăng ký:', err);
    }
    let message = 'Đăng ký thất bại. Vui lòng thử lại.';
    if (err.code === 'USER_EXISTS') message = err.message;
    else if (err.name === 'ValidationError' && err.errors) {
      const first = Object.values(err.errors)[0];
      message = first ? first.message : message;
    } else if (err.code === 11000) message = 'Tên đăng nhập đã tồn tại.';
    else if (err.message) message = err.message;
    return res.render('register', { title: 'Đăng ký', error: message });
  }
}

/**
 * POST /logout - clear token cookie
 */
function postLogout(req, res) {
  res.clearCookie('token');
  res.redirect('/login');
}

/**
 * GET / - home, require JWT; render with user or redirect to login
 */
function getHome(req, res) {
  const token = req.cookies?.token;
  if (!token) return res.redirect('/login');
  try {
    const decoded = jwtHelper.verify(token);
    res.render('home', { title: 'Trang chủ', user: decoded });
  } catch {
    res.clearCookie('token');
    res.redirect('/login');
  }
}

module.exports = {
  getLogin,
  getRegister,
  postLogin,
  postRegister,
  postLogout,
  getHome,
};
