/**
 * Water tracker service - per-day logs with add, edit, delete entries
 */
const mongoose = require('mongoose');
const WaterLog = require('../models/WaterLog');
const {
  getTodayIso,
  isDateNotInFuture,
  resolveIsoDate,
} = require('../helpers/dateHelper');

/**
 * Recalculate totalMl from entries array
 * @param {import('mongoose').Document} log
 */
function syncTotalMl(log) {
  log.totalMl = log.entries.reduce((sum, entry) => sum + entry.amountMl, 0);
}

/**
 * Migrate legacy logs that only had totalMl (no entries)
 * @param {import('mongoose').Document} log
 */
function migrateLegacyTotal(log) {
  if (log.entries.length === 0 && log.totalMl > 0) {
    log.entries.push({ amountMl: log.totalMl });
  }
}

/**
 * Find or create WaterLog for user and date (YYYY-MM-DD)
 * @param {string} userId
 * @param {string} [date]
 * @returns {Promise<import('mongoose').Document>}
 */
async function getOrCreateLog(userId, date = getTodayIso()) {
  let log = await WaterLog.findOne({
    userId: new mongoose.Types.ObjectId(userId),
    date,
  });
  if (!log) {
    log = await WaterLog.create({
      userId: new mongoose.Types.ObjectId(userId),
      date,
      totalMl: 0,
      entries: [],
    });
    return log;
  }
  migrateLegacyTotal(log);
  syncTotalMl(log);
  if (log.isModified()) await log.save();
  return log;
}

/**
 * Get day log with entries for rendering
 * @param {string} userId
 * @param {string} [date]
 * @returns {Promise<{ date: string, totalMl: number, entries: Array }>}
 */
async function getDayLog(userId, date = getTodayIso()) {
  const log = await WaterLog.findOne({
    userId: new mongoose.Types.ObjectId(userId),
    date,
  });
  if (!log) {
    return { date, totalMl: 0, entries: [] };
  }
  migrateLegacyTotal(log);
  syncTotalMl(log);
  if (log.isModified()) await log.save();
  const entries = log.entries.map((e) => ({
    id: e._id.toString(),
    amountMl: e.amountMl,
    createdAt: e.createdAt,
  }));
  entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { date: log.date, totalMl: log.totalMl, entries };
}

/**
 * List recent days with totals (for history)
 * @param {string} userId
 * @param {number} [limit]
 */
async function getRecentDays(userId, limit = 14) {
  const logs = await WaterLog.find({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .sort({ date: -1 })
    .limit(limit)
    .lean();
  return logs.map((log) => ({
    date: log.date,
    totalMl: log.totalMl,
    entryCount: log.entries ? log.entries.length : 0,
  }));
}

/**
 * Add water intake entry for a day
 * @param {string} userId
 * @param {number} amountMl
 * @param {string} [date]
 */
async function addIntake(userId, amountMl, date = getTodayIso()) {
  const num = Number(amountMl);
  if (!Number.isFinite(num) || num <= 0) {
    const err = new Error('Lượng nước phải là số dương (ml)');
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  if (!isDateNotInFuture(date)) {
    const err = new Error('Không thể thêm cho ngày trong tương lai');
    err.code = 'INVALID_DATE';
    throw err;
  }
  const log = await getOrCreateLog(userId, date);
  log.entries.push({ amountMl: num });
  syncTotalMl(log);
  await log.save();
  return { totalMl: log.totalMl, entryId: log.entries[log.entries.length - 1]._id.toString() };
}

/**
 * Update a single entry amount
 * @param {string} userId
 * @param {string} entryId
 * @param {number} amountMl
 * @param {string} [date]
 */
async function updateEntry(userId, entryId, amountMl, date = getTodayIso()) {
  const num = Number(amountMl);
  if (!Number.isFinite(num) || num <= 0) {
    const err = new Error('Lượng nước phải là số dương (ml)');
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  if (!mongoose.Types.ObjectId.isValid(entryId)) {
    const err = new Error('Không tìm thấy bản ghi');
    err.code = 'NOT_FOUND';
    throw err;
  }
  const log = await getOrCreateLog(userId, date);
  const entry = log.entries.id(entryId);
  if (!entry) {
    const err = new Error('Không tìm thấy bản ghi');
    err.code = 'NOT_FOUND';
    throw err;
  }
  entry.amountMl = num;
  syncTotalMl(log);
  await log.save();
  return { totalMl: log.totalMl };
}

/**
 * Delete a single entry
 * @param {string} userId
 * @param {string} entryId
 * @param {string} [date]
 */
async function deleteEntry(userId, entryId, date = getTodayIso()) {
  if (!mongoose.Types.ObjectId.isValid(entryId)) {
    const err = new Error('Không tìm thấy bản ghi');
    err.code = 'NOT_FOUND';
    throw err;
  }
  const log = await getOrCreateLog(userId, date);
  const entry = log.entries.id(entryId);
  if (!entry) {
    const err = new Error('Không tìm thấy bản ghi');
    err.code = 'NOT_FOUND';
    throw err;
  }
  entry.deleteOne();
  syncTotalMl(log);
  await log.save();
  return { totalMl: log.totalMl };
}

/**
 * Reset all data for a day
 * @param {string} userId
 * @param {string} [date]
 */
async function resetDay(userId, date = getTodayIso()) {
  const log = await getOrCreateLog(userId, date);
  log.entries = [];
  log.totalMl = 0;
  await log.save();
  return { totalMl: 0 };
}

/**
 * Delete entire day log (remove from recent history)
 * @param {string} userId
 * @param {string} date
 */
async function deleteDayLog(userId, date) {
  const result = await WaterLog.deleteOne({
    userId: new mongoose.Types.ObjectId(userId),
    date,
  });
  if (result.deletedCount === 0) {
    const err = new Error('Không tìm thấy dữ liệu ngày này');
    err.code = 'NOT_FOUND';
    throw err;
  }
  return { deleted: true };
}

/**
 * Delete all water logs for user (clear recent history)
 * @param {string} userId
 */
async function clearAllHistory(userId) {
  const result = await WaterLog.deleteMany({
    userId: new mongoose.Types.ObjectId(userId),
  });
  return { deletedCount: result.deletedCount };
}

/**
 * Set day total (replace entries with one record)
 * @param {string} userId
 * @param {string} date
 * @param {number} totalMl
 */
async function setDayTotal(userId, date, totalMl) {
  const num = Number(totalMl);
  if (!Number.isFinite(num) || num <= 0) {
    const err = new Error('Tổng lượng nước phải là số dương (ml)');
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  if (!isDateNotInFuture(date)) {
    const err = new Error('Không thể cập nhật ngày trong tương lai');
    err.code = 'INVALID_DATE';
    throw err;
  }
  const log = await getOrCreateLog(userId, date);
  log.entries = [{ amountMl: num }];
  syncTotalMl(log);
  await log.save();
  return { date: log.date, totalMl: log.totalMl };
}

/**
 * Update history day: change date and/or total
 * @param {string} userId
 * @param {string} originalDate
 * @param {string} newDate
 * @param {number} totalMl
 */
async function updateHistoryDay(userId, originalDate, newDate, totalMl) {
  const num = Number(totalMl);
  if (!Number.isFinite(num) || num <= 0) {
    const err = new Error('Tổng lượng nước phải là số dương (ml)');
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  if (!isDateNotInFuture(newDate)) {
    const err = new Error('Không thể cập nhật ngày trong tương lai');
    err.code = 'INVALID_DATE';
    throw err;
  }

  const userOid = new mongoose.Types.ObjectId(userId);
  const log = await WaterLog.findOne({ userId: userOid, date: originalDate });
  if (!log) {
    const err = new Error('Không tìm thấy dữ liệu ngày này');
    err.code = 'NOT_FOUND';
    throw err;
  }

  if (originalDate !== newDate) {
    const duplicate = await WaterLog.findOne({ userId: userOid, date: newDate });
    if (duplicate) {
      const err = new Error('Ngày này đã có trong lịch sử');
      err.code = 'DATE_EXISTS';
      throw err;
    }
    log.date = newDate;
  }

  log.entries = [{ amountMl: num }];
  syncTotalMl(log);
  await log.save();
  return { date: log.date, totalMl: log.totalMl };
}

module.exports = {
  addIntake,
  updateEntry,
  deleteEntry,
  resetDay,
  deleteDayLog,
  clearAllHistory,
  setDayTotal,
  updateHistoryDay,
  getDayLog,
  getRecentDays,
  getTodayDate: getTodayIso,
  resolveDate: resolveIsoDate,
};
