const requireMerchant = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: 'Debes iniciar sesión para realizar esta acción.',
    });
  }

  if (!['merchant', 'admin'].includes(req.user.role)) {
    return res.status(403).json({
      message: 'No tienes permisos para publicar promociones.',
    });
  }

  return next();
};

module.exports = requireMerchant;
