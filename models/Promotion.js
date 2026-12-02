const mongoose = require("mongoose");

const promotionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "El título de la promoción es obligatorio"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      maxlength: 1000,
    },

    category: {
      type: String,
      required: [true, "La categoría es obligatoria"],
      enum: [
        "technology",
        "fashion",
        "home",
        "sports",
        "beauty",
        "appliances",
        "toys",
        "food",
        "other",
      ],
    },

    originalPrice: {
      type: Number,
      required: [true, "El precio original es obligatorio"],
      min: [0.01, "El precio original debe ser mayor que cero"],
    },

    discountPrice: {
      type: Number,
      required: [true, "El precio con descuento es obligatorio"],
      min: [0, "El precio con descuento no puede ser negativo"],
      validate: {
        validator: function (value) {
          return value <= this.originalPrice;
        },
        message: "El precio promocional no puede superar el precio original",
      },
    },

    discountPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },

    imageUrl: {
      type: String,
      required: [true, "La imagen es obligatoria"],
      trim: true,
      validate: {
        validator: function (value) {
          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "La URL de la imagen no es válida",
      },
    },

    productUrl: {
      type: String,
      required: [true, "El enlace del comercio es obligatorio"],
      trim: true,
      validate: {
        validator: function (value) {
          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "El enlace del comercio no es válido",
      },
    },

    merchant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    startDate: {
      type: Date,
      default: Date.now,
    },

    endDate: {
      type: Date,
      required: [true, "La fecha de finalización es obligatoria"],
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: "La fecha de finalización debe ser posterior a la inicial",
      },
    },

    status: {
      type: String,
      enum: ["active", "paused", "expired"],
      default: "active",
    },

    // Estadísticas de la promoción
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    clickCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Calcular automáticamente el porcentaje de descuento
promotionSchema.pre("validate", function () {
  if (
    this.originalPrice > 0 &&
    this.discountPrice >= 0 &&
    this.discountPrice <= this.originalPrice
  ) {
    this.discountPercentage = Math.round(
      ((this.originalPrice - this.discountPrice) / this.originalPrice) * 100,
    );
  }
});

module.exports = mongoose.model("Promotion", promotionSchema);
