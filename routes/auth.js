const express = require("express");

const { register, login, changePassword } = require("../controllers/auth");

const auth = require("../middlewares/auth");

const router = express.Router();

// REGISTRO
router.post("/register", register);

// INICIO DE SESIÓN
router.post("/login", login);

// CAMBIAR CONTRASEÑA
// Esta ruta requiere que el usuario haya iniciado sesión.
router.patch("/change-password", auth, changePassword);

module.exports = router;
