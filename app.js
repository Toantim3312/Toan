/**
 * Express MVC - Main application entry
 * Loads env, middleware, routes and view engine
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

const authRoutes = require('./src/routes/authRoutes');
const waterRoutes = require('./src/routes/waterRoutes');
const { formatDDMMYYYY, formatDDMMYYYYHHmm } = require('./src/helpers/dateHelper');

const app = express();

// View engine: EJS, views in src/views
app.set('views', path.join(__dirname, 'src', 'views'));
app.set('view engine', 'ejs');
// dd/mm/yyyy and dd/mm/yyyy HH:mm for all templates
app.locals.formatDate = formatDDMMYYYY;
app.locals.formatDateTime = formatDDMMYYYYHHmm;

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'src', 'public')));

// Mount routes
app.use('/', authRoutes);
app.use('/water', waterRoutes);

// 404 handler (must have 3 args so Express passes next)
app.use((req, res, next) => {
  res.status(404).render('error', { message: 'Không tìm thấy trang' });
});

// Error handler (4 args; only call next if it is a function, e.g. Express 5 end of chain)
app.use((err, req, res, next) => {
  if (res.headersSent && typeof next === 'function') return next(err);
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
