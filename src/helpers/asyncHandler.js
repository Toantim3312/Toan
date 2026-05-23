/**
 * Wraps async route handler to catch errors and pass to Express next()
 * Use: router.get('/path', asyncHandler(controller.method))
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      if (typeof next === 'function') next(err);
      else console.error('asyncHandler:', err);
    });
  };
}

module.exports = asyncHandler;
