const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for dev
  console.error(err);

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new Error(message);
    res.statusCode = 404;
  }

  // Mongoose duplicate key (MongoServerError code 11000)
  if (err.code === 11000) {
    const message = 'Duplicate field value entered. An account with this email already exists.';
    error = new Error(message);
    res.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new Error(message);
    res.statusCode = 400;
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid authorization token';
    error = new Error(message);
    res.statusCode = 401;
  }

  res.status(res.statusCode === 200 ? 500 : res.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error'
  });
};

module.exports = errorHandler;
