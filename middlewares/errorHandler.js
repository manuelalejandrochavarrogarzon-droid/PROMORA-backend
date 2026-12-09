const { isCelebrateError } = require('celebrate');

const errorHandler = (error, req, res, next) => {
  console.error('Error del servidor:', error);

  if (res.headersSent) {
    return next(error);
  }

  if (isCelebrateError(error)) {
    return res.status(400).json({
      success: false,
      message: 'Los datos enviados no son válidos. Verifica la información.',
    });
  }

  let statusCode = error.statusCode || error.status || 500;

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
  }

  if (statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  const message = statusCode >= 500
    ? 'Ha ocurrido un error interno del servidor. Inténtalo nuevamente.'
    : error.publicMessage || 'La solicitud no pudo procesarse.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
