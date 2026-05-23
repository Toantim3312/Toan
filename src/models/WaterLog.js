/**
 * WaterLog model - water intake per user per day with individual entries
 */
const mongoose = require('mongoose');

const waterEntrySchema = new mongoose.Schema({
  amountMl: { type: Number, required: true, min: 1 },
}, {
  timestamps: true,
});

const waterLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // stored YYYY-MM-DD, displayed dd/mm/yyyy
  totalMl: { type: Number, default: 0, min: 0 },
  entries: { type: [waterEntrySchema], default: [] },
}, {
  timestamps: true,
});

waterLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('WaterLog', waterLogSchema);
