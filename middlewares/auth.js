const jwt = require('jsonwebtoken');
const config = require('../config');

const auth = (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Debes iniciar sesión para continuar.',
    });
  }

  if (!config.JWT_SECRET) {
    console.error('No está configurada la variable JWT_SECRET.');

    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor.',
    });
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, config.JWT_SECRET);

    req.user = payload;

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'El token de autenticación no es válido o ha expirado.',
    });
  }
};

module.exports = auth;
