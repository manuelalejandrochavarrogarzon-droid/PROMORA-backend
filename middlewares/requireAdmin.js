// ==========================================
// VALIDAR PERMISOS DE ADMINISTRADOR
// ==========================================

const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Debes iniciar sesión para continuar.',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'No tienes permisos de administrador.',
    });
  }

  return next();
};

module.exports = requireAdmin;
