const errorHandler = (err, req, res, _next) => {
  const statusCode =
    err.name === 'MulterError' ? 400 : err.statusCode || 500
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  })
}

module.exports = errorHandler
