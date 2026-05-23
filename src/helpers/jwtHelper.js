/**
 * JWT helper - sign and verify tokens using env JWT_SECRET
 */
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-env';
const DEFAULT_EXPIRES_IN = '7d';

/**
 * Sign payload into JWT
 * @param {Object} payload - data to encode
 * @param {string} [expiresIn] - e.g. '7d', '1h'
 * @returns {string} token
 */
function sign(payload, expiresIn = DEFAULT_EXPIRES_IN) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verify and decode JWT
 * @param {string} token
 * @returns {Object} decoded payload
 * @throws if invalid or expired
 */
function verify(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { sign, verify };
