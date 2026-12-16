const express = require('express');

const {
  getCurrentUser,
  updateCurrentUser,
  getAllUsers,
} = require('../controllers/users');

const auth = require('../middlewares/auth');
const requireAdmin = require('../middlewares/requireAdmin');
const { validateUpdateProfile } = require('../middlewares/validation');

const router = express.Router();

// Consultar el perfil del usuario autenticado
router.get('/me', auth, getCurrentUser);

// Actualizar el perfil del usuario autenticado
router.patch('/me', auth, validateUpdateProfile, updateCurrentUser);

// Consultar todos los usuarios (solo administrador)
router.get('/', auth, requireAdmin, getAllUsers);

module.exports = router;
