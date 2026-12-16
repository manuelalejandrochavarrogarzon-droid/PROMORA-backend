const { celebrate, Joi, Segments } = require('celebrate');

const categories = [
  'technology',
  'fashion',
  'home',
  'sports',
  'beauty',
  'appliances',
  'toys',
  'food',
  'other',
];

const objectIdSchema = Joi.string().hex().length(24).required();

// REGISTRO DE USUARIOS
const validateRegister = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().min(2).max(60)
      .required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid('customer', 'merchant'),
    businessName: Joi.string().max(100).allow(''),
  }).unknown(false),
});

// INICIO DE SESIÓN
const validateLogin = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }).unknown(false),
});

// CAMBIAR CONTRASEÑA
const validateChangePassword = celebrate({
  [Segments.BODY]: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
  }).unknown(false),
});

// ACTUALIZAR PERFIL
const validateUpdateProfile = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().strict().trim().min(2)
      .max(60),
    email: Joi.string().email(),
    businessName: Joi.string().max(100).allow(''),
  })
    .min(1)
    .unknown(false),
});

// CAMPOS DE PROMOCIONES
const promotionFields = {
  title: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().max(1000),
  category: Joi.string().valid(...categories),
  originalPrice: Joi.number().positive(),
  discountPrice: Joi.number().min(0),
  imageUrl: Joi.string().uri({ scheme: ['http', 'https'] }),
  productUrl: Joi.string().uri({ scheme: ['http', 'https'] }),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
};

// CREAR PROMOCIÓN
const validateCreatePromotion = celebrate({
  [Segments.BODY]: Joi.object({
    ...promotionFields,
    title: promotionFields.title.required(),
    description: promotionFields.description.required(),
    category: promotionFields.category.required(),
    originalPrice: promotionFields.originalPrice.required(),
    discountPrice: promotionFields.discountPrice.required(),
    imageUrl: promotionFields.imageUrl.required(),
    productUrl: promotionFields.productUrl.required(),
    endDate: promotionFields.endDate.required(),
  })
    .unknown(false)
    .custom((value, helpers) => {
      if (value.discountPrice > value.originalPrice) {
        return helpers.error('any.invalid');
      }

      if (
        value.startDate
        && value.endDate
        && new Date(value.endDate) <= new Date(value.startDate)
      ) {
        return helpers.error('any.invalid');
      }

      return value;
    }, 'Validación de precios y fechas'),
});

// ACTUALIZAR PROMOCIÓN
const validateUpdatePromotion = celebrate({
  [Segments.BODY]: Joi.object(promotionFields)
    .min(1)
    .unknown(false)
    .custom((value, helpers) => {
      if (
        value.originalPrice !== undefined
        && value.discountPrice !== undefined
        && value.discountPrice > value.originalPrice
      ) {
        return helpers.error('any.invalid');
      }

      if (
        value.startDate
        && value.endDate
        && new Date(value.endDate) <= new Date(value.startDate)
      ) {
        return helpers.error('any.invalid');
      }

      return value;
    }, 'Validación de precios y fechas'),
});

// VALIDAR ID DE PROMOCIÓN
const validatePromotionId = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: objectIdSchema,
  }),
});

// VALIDAR ESTADO DE PROMOCIÓN PARA ADMINISTRADORES
const validateAdminPromotionStatus = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: objectIdSchema,
  }),
  [Segments.BODY]: Joi.object({
    status: Joi.string().valid('active', 'paused', 'expired').required(),
  }).unknown(false),
});

module.exports = {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateUpdateProfile,
  validateCreatePromotion,
  validateUpdatePromotion,
  validatePromotionId,
  validateAdminPromotionStatus,
};
