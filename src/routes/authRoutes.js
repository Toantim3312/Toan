/**
 * Auth routes - mount auth controller handlers
 */
const express = require('express');
const asyncHandler = require('../helpers/asyncHandler');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/', authController.getHome);
router.get('/login', authController.getLogin);
router.get('/register', authController.getRegister);
router.post('/login', asyncHandler(authController.postLogin));
router.post('/register', asyncHandler(authController.postRegister));
router.post('/logout', authController.postLogout);

module.exports = router;
