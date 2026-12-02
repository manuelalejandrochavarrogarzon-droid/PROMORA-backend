const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// REGISTRO DE USUARIOS
const register = async (req, res) => {
  try {
    const { name, email, password, role, businessName } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Debes completar nombre, correo y contraseña",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "La contraseña debe tener mínimo 8 caracteres",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Este correo ya está registrado",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userRole = role === "merchant" ? "merchant" : "customer";

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
      businessName: userRole === "merchant" ? businessName || "" : "",
    });

    res.status(201).json({
      message: "Usuario registrado correctamente",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
      },
    });
  } catch (error) {
    console.error("Error en el registro:", error);

    res.status(500).json({
      message: "Error interno al registrar el usuario",
    });
  }
};

// INICIO DE SESIÓN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Debes ingresar correo y contraseña",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Correo o contraseña incorrectos",
      });
    }

    const passwordIsValid = await bcrypt.compare(password, user.password);

    if (!passwordIsValid) {
      return res.status(401).json({
        message: "Correo o contraseña incorrectos",
      });
    }

    const token = jwt.sign(
      {
        _id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.status(200).json({
      message: "Inicio de sesión exitoso",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
      },
    });
  } catch (error) {
    console.error("Error en el inicio de sesión:", error);

    res.status(500).json({
      message: "Error interno al iniciar sesión",
    });
  }
};

// CAMBIAR CONTRASEÑA
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Debes completar la contraseña actual y la nueva contraseña",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "La nueva contraseña debe tener mínimo 8 caracteres",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "La nueva contraseña debe ser diferente a la actual",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "No se encontró el usuario",
      });
    }

    const passwordIsValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        message: "La contraseña actual es incorrecta",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Tu contraseña se actualizó correctamente",
    });
  } catch (error) {
    console.error("Error al cambiar la contraseña:", error);

    return res.status(500).json({
      message: "Error interno al cambiar la contraseña",
    });
  }
};

module.exports = {
  register,
  login,
  changePassword,
};
