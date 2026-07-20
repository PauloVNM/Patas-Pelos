function errorHandler(err, req, res, next) {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  
  const message = statusCode === 500 
    ? 'Internal server error. Please try again later.' 
    : err.message || 'An unexpected error occurred.';

  res.status(statusCode).json({
    status: 'error',
    message: message
  });
}

module.exports = {
  errorHandler
};