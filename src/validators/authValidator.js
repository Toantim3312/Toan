/**
 * Auth validation schemas using Joi
 * Used for login and register request body
 */
const Joi = require('joi');

const loginSchema = Joi.object({
  username: Joi.string().trim().required().messages({
    'string.empty': 'Vui lòng nhập tên đăng nhập',
    'any.required': 'Vui lòng nhập tên đăng nhập',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Vui lòng nhập mật khẩu',
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
});

const registerSchema = Joi.object({
  username: Joi.string().trim().min(2).max(50).required().messages({
    'string.empty': 'Vui lòng nhập tên đăng nhập',
    'string.min': 'Tên đăng nhập tối thiểu 2 ký tự',
    'string.max': 'Tên đăng nhập tối đa 50 ký tự',
    'any.required': 'Vui lòng nhập tên đăng nhập',
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Vui lòng nhập mật khẩu',
    'string.min': 'Mật khẩu tối thiểu 6 ký tự',
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
});

/**
 * Validate login body, returns { value, error } (error is Joi error with details)
 */
function validateLogin(body) {
  return loginSchema.validate(body, { abortEarly: false });
}

/**
 * Validate register body, returns { value, error }
 */
function validateRegister(body) {
  return registerSchema.validate(body, { abortEarly: false });
}

module.exports = { validateLogin, validateRegister };
