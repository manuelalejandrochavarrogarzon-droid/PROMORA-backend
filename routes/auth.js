const router = require('express').Router();

const { register, login, changePassword } = require('../controllers/auth');

const auth = require('../middlewares/auth');

const {
  validateRegister,
  validateLogin,
  validateChangePassword,
} = require('../middlewares/validation');

// Registro de usuarios
router.post('/register', validateRegister, register);

// Inicio de sesión
router.post('/login', validateLogin, login);

// Cambio de contraseña
router.patch('/change-password', auth, validateChangePassword, changePassword);

module.exports = router;
