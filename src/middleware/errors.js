function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.name === 'MulterError') return res.status(400).json({ message: error.message });
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(', ') });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'Email address is already registered' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid resource ID' });
  return res.status(error.status || 500).json({ message: error.status ? error.message : 'Internal server error' });
}

module.exports = { notFound, errorHandler };
