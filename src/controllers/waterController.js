/**
 * Water tracker controller - per-day CRUD for intake entries
 */
const waterService = require('../services/waterService');
const { formatDDMMYYYY } = require('../helpers/dateHelper');
const {
  validateAddIntake,
  validateUpdateEntry,
  validateDateOnly,
  validateHistoryEdit,
} = require('../validators/waterValidator');

/**
 * Build view data for water page
 */
async function buildPageData(req, options = {}) {
  const selectedDate = waterService.resolveDate(
    options.date || req.query?.date || req.body?.date
  );
  const dayLog = await waterService.getDayLog(req.user.userId, selectedDate);
  const recentDays = await waterService.getRecentDays(req.user.userId);
  const today = waterService.getTodayDate();

  return {
    title: 'Theo dõi lượng nước uống',
    user: req.user,
    selectedDate,
    today,
    totalMl: dayLog.totalMl,
    entries: dayLog.entries,
    recentDays,
    error: options.error ?? null,
    success: options.success ?? null,
  };
}

/**
 * Render water page with optional messages
 */
async function renderWaterPage(req, res, options = {}) {
  try {
    const data = await buildPageData(req, options);
    res.render('water', data);
  } catch (err) {
    res.render('water', {
      title: 'Theo dõi lượng nước uống',
      user: req.user,
      selectedDate: waterService.getTodayDate(),
      today: waterService.getTodayDate(),
      totalMl: 0,
      entries: [],
      recentDays: [],
      error: 'Không tải được dữ liệu. Vui lòng thử lại.',
      success: null,
    });
  }
}

/**
 * GET /water - tracker page with day selector and entry list
 */
async function getPage(req, res) {
  const successFromReset = req.query.reset === '1' ? 'Đã xóa toàn bộ dữ liệu ngày này.' : null;
  await renderWaterPage(req, res, { success: successFromReset });
}

/**
 * POST /water/add - add new intake entry
 */
async function postAdd(req, res) {
  const selectedDate = waterService.resolveDate(req.body?.date || req.query?.date);
  try {
    const { error, value } = validateAddIntake(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return renderWaterPage(req, res, { date: selectedDate, error: msg });
    }
    const date = waterService.resolveDate(value.date || selectedDate);
    const { totalMl } = await waterService.addIntake(req.user.userId, value.amount, date);
    return renderWaterPage(req, res, {
      date,
      success: `Đã thêm ${value.amount} ml. Tổng ngày ${formatDDMMYYYY(date)}: ${totalMl} ml.`,
    });
  } catch (err) {
    let msg = 'Thêm không thành công.';
    if (err.code === 'INVALID_AMOUNT' || err.code === 'INVALID_DATE') msg = err.message;
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/edit/:entryId - update entry amount
 */
async function postEdit(req, res) {
  const { entryId } = req.params;
  const selectedDate = waterService.resolveDate(req.body?.date || req.query?.date);
  try {
    const { error, value } = validateUpdateEntry(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return renderWaterPage(req, res, { date: selectedDate, error: msg });
    }
    const date = waterService.resolveDate(value.date || selectedDate);
    const { totalMl } = await waterService.updateEntry(
      req.user.userId,
      entryId,
      value.amount,
      date
    );
    return renderWaterPage(req, res, {
      date,
      success: `Đã cập nhật thành ${value.amount} ml. Tổng ngày ${formatDDMMYYYY(date)}: ${totalMl} ml.`,
    });
  } catch (err) {
    let msg = 'Cập nhật không thành công.';
    if (err.code === 'INVALID_AMOUNT') msg = err.message;
    if (err.code === 'NOT_FOUND') msg = err.message;
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/delete/:entryId - remove one entry
 */
async function postDelete(req, res) {
  const { entryId } = req.params;
  const { error, value } = validateDateOnly(req.body || {});
  const selectedDate = waterService.resolveDate(
    (value && value.date) || req.body?.date || req.query?.date
  );
  if (error) {
    const msg = error.details.map((d) => d.message).join('. ');
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
  try {
    const date = waterService.resolveDate(value?.date || selectedDate);
    const { totalMl } = await waterService.deleteEntry(req.user.userId, entryId, date);
    return renderWaterPage(req, res, {
      date,
      success: `Đã xóa bản ghi. Tổng ngày ${formatDDMMYYYY(date)}: ${totalMl} ml.`,
    });
  } catch (err) {
    const msg = err.code === 'NOT_FOUND' ? err.message : 'Xóa không thành công.';
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/reset - clear all entries for selected day
 */
async function postReset(req, res) {
  const { error, value } = validateDateOnly(req.body || {});
  const selectedDate = waterService.resolveDate(
    (value && value.date) || req.body?.date || req.query?.date
  );
  if (error) {
    const msg = error.details.map((d) => d.message).join('. ');
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
  const date = waterService.resolveDate(value?.date || selectedDate);
  await waterService.resetDay(req.user.userId, date);
  return res.redirect(`/water?date=${encodeURIComponent(date)}&reset=1`);
}

/**
 * POST /water/history/add - add day to recent history
 */
async function postHistoryAdd(req, res) {
  const selectedDate = waterService.resolveDate(req.body?.date || req.query?.date);
  try {
    const { error, value } = validateAddIntake(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return renderWaterPage(req, res, { date: selectedDate, error: msg });
    }
    const date = waterService.resolveDate(value.date || selectedDate);
    const { totalMl } = await waterService.addIntake(req.user.userId, value.amount, date);
    return renderWaterPage(req, res, {
      date,
      success: `Đã thêm vào lịch sử: ${formatDDMMYYYY(date)} — ${totalMl} ml.`,
    });
  } catch (err) {
    let msg = 'Thêm lịch sử không thành công.';
    if (err.code === 'INVALID_AMOUNT' || err.code === 'INVALID_DATE') msg = err.message;
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/history/edit - update day in recent history
 */
async function postHistoryEdit(req, res) {
  const selectedDate = waterService.resolveDate(req.body?.date || req.query?.date);
  try {
    const { error, value } = validateHistoryEdit(req.body || {});
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ') || 'Dữ liệu không hợp lệ.';
      return renderWaterPage(req, res, { date: selectedDate, error: msg });
    }
    const originalDate = waterService.resolveDate(value.originalDate);
    const newDate = waterService.resolveDate(value.date);
    const { date, totalMl } = await waterService.updateHistoryDay(
      req.user.userId,
      originalDate,
      newDate,
      value.amount
    );
    return renderWaterPage(req, res, {
      date,
      success: `Đã cập nhật lịch sử ${formatDDMMYYYY(date)}: ${totalMl} ml.`,
    });
  } catch (err) {
    let msg = 'Cập nhật lịch sử không thành công.';
    if (err.code === 'INVALID_AMOUNT' || err.code === 'INVALID_DATE') msg = err.message;
    if (err.code === 'NOT_FOUND' || err.code === 'DATE_EXISTS') msg = err.message;
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/history/delete - remove one day from history
 */
async function postDeleteHistoryDay(req, res) {
  const { error, value } = validateDateOnly(req.body || {});
  const selectedDate = waterService.resolveDate(
    (value && value.date) || req.body?.date || req.query?.date
  );
  if (error) {
    const msg = error.details.map((d) => d.message).join('. ');
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
  try {
    const date = waterService.resolveDate(value?.date || selectedDate);
    await waterService.deleteDayLog(req.user.userId, date);
    const today = waterService.getTodayDate();
    const redirectDate = date === selectedDate ? today : selectedDate;
    return renderWaterPage(req, res, {
      date: redirectDate,
      success: `Đã xóa lịch sử ngày ${formatDDMMYYYY(date)}.`,
    });
  } catch (err) {
    const msg = err.code === 'NOT_FOUND' ? err.message : 'Xóa lịch sử không thành công.';
    return renderWaterPage(req, res, { date: selectedDate, error: msg });
  }
}

/**
 * POST /water/history/clear - remove all history for user
 */
async function postClearHistory(req, res) {
  const { deletedCount } = await waterService.clearAllHistory(req.user.userId);
  const today = waterService.getTodayDate();
  return renderWaterPage(req, res, {
    date: today,
    success: deletedCount > 0
      ? `Đã xóa toàn bộ lịch sử (${deletedCount} ngày).`
      : 'Không có lịch sử để xóa.',
  });
}

module.exports = {
  getPage,
  postAdd,
  postEdit,
  postDelete,
  postReset,
  postHistoryAdd,
  postHistoryEdit,
  postDeleteHistoryDay,
  postClearHistory,
};
