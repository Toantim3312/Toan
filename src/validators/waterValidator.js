/**
 * Water tracker validation schemas using Joi
 */
const Joi = require('joi');

const amountSchema = Joi.number().min(1).required().messages({
  'number.min': 'Lượng nước (ml) phải lớn hơn 0',
  'any.required': 'Vui lòng nhập lượng nước (ml)',
});

const dateSchema = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional().messages({
  'string.pattern.base': 'Ngày không hợp lệ (định dạng dd/mm/yyyy hoặc dd/mm/yyyy HH:mm)',
});

const addIntakeSchema = Joi.object({
  amount: amountSchema,
  date: dateSchema,
});

const updateEntrySchema = Joi.object({
  amount: amountSchema,
  date: dateSchema,
});

const dateOnlySchema = Joi.object({
  date: dateSchema,
});

const historyEditSchema = Joi.object({
  originalDate: dateSchema.required().messages({
    'any.required': 'Thiếu ngày gốc',
  }),
  date: dateSchema.required().messages({
    'any.required': 'Vui lòng chọn ngày',
  }),
  amount: amountSchema,
});

/**
 * Parse numeric field from form body
 * @param {unknown} value
 */
function parseAmount(value) {
  if (value === undefined || value === '') return undefined;
  return Number(value);
}

/**
 * Validate add intake body
 */
function validateAddIntake(body) {
  return addIntakeSchema.validate(
    { amount: parseAmount(body?.amount), date: body?.date },
    { abortEarly: false }
  );
}

/**
 * Validate update entry body
 */
function validateUpdateEntry(body) {
  return updateEntrySchema.validate(
    { amount: parseAmount(body?.amount), date: body?.date },
    { abortEarly: false }
  );
}

/**
 * Validate date-only body (delete, reset)
 */
function validateDateOnly(body) {
  return dateOnlySchema.validate({ date: body?.date }, { abortEarly: false });
}

/**
 * Validate history day edit (originalDate, date, amount)
 */
function validateHistoryEdit(body) {
  return historyEditSchema.validate(
    {
      originalDate: body?.originalDate,
      date: body?.date,
      amount: parseAmount(body?.amount),
    },
    { abortEarly: false }
  );
}

module.exports = {
  validateAddIntake,
  validateUpdateEntry,
  validateDateOnly,
  validateHistoryEdit,
};
