/**
 * Auth middleware - verify JWT cookie, set req.user or redirect to login
 */
const jwtHelper = require('../helpers/jwtHelper');

/**
 * Require valid JWT; set req.user (decoded payload) or redirect to /login
 */
function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.redirect('/login');
  try {
    req.user = jwtHelper.verify(token);
    if (typeof next === 'function') next();
  } catch {
    res.clearCookie('token');
    res.redirect('/login');
  }
}

module.exports = { requireAuth };
