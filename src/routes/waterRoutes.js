/**
 * Water tracker routes - all require auth
 */
const express = require('express');
const asyncHandler = require('../helpers/asyncHandler');
const authMiddleware = require('../middlewares/authMiddleware');
const waterController = require('../controllers/waterController');

const router = express.Router();
router.use(authMiddleware.requireAuth);

router.get('/', asyncHandler(waterController.getPage));
router.post('/add', asyncHandler(waterController.postAdd));
router.post('/edit/:entryId', asyncHandler(waterController.postEdit));
router.post('/delete/:entryId', asyncHandler(waterController.postDelete));
router.post('/reset', asyncHandler(waterController.postReset));
router.post('/history/add', asyncHandler(waterController.postHistoryAdd));
router.post('/history/edit', asyncHandler(waterController.postHistoryEdit));
router.post('/history/delete', asyncHandler(waterController.postDeleteHistoryDay));
router.post('/history/clear', asyncHandler(waterController.postClearHistory));

module.exports = router;
