const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    email: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El correo electrónico no es válido'],
    },

    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ['customer', 'merchant', 'admin'],
      default: 'customer',
    },

    businessName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },

    // PROMOCIONES FAVORITAS DEL USUARIO
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Promotion',
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model('User', userSchema);
