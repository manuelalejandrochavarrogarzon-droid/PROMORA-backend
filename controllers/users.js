const User = require('../models/User');

// ==========================================
// CONSULTAR PERFIL DEL USUARIO AUTENTICADO
// ==========================================

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'No se encontró el usuario',
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// ACTUALIZAR PERFIL DEL USUARIO AUTENTICADO
// ==========================================

const updateCurrentUser = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'businessName'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No hay información válida para actualizar',
      });
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Perfil actualizado correctamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// CONSULTAR TODOS LOS USUARIOS (ADMIN)
// ==========================================

const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;

    const filters = {};

    if (role) {
      const allowedRoles = ['customer', 'merchant', 'admin'];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          message: 'El tipo de usuario no es válido',
        });
      }

      filters.role = role;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i',
      );

      filters.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { businessName: searchRegex },
      ];
    }

    const users = await User.find(filters)
      .select('name email role businessName createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: users.length,
      users: users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
        createdAt: user.createdAt,
      })),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  getAllUsers,
};
