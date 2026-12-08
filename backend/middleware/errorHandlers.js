function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors: messages });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} already exists.` });
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid id or value.' });
  console.error('[ERROR]', err.message);
  return res.status(err.status || 500).json({ success: false, message: err.publicMessage || 'An unexpected server error occurred.' });
}

module.exports = { notFound, errorHandler };
