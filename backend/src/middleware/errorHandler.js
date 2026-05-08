function notFound(req, res, next) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  console.error(`[${new Date().toISOString()}] ${status} ${err.message}`);
  if (status >= 500) console.error(err.stack);
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };
