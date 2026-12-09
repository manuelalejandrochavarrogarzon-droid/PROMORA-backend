const mongoose = require('mongoose');
const Promotion = require('../models/Promotion');

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

// Escapar caracteres especiales en búsquedas
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Enviar los errores al middleware centralizado
const forwardError = (error, next, publicMessage) => {
  console.error('Error en el controlador de promociones:', error);

  const handledError = new Error(publicMessage);

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    handledError.statusCode = 400;
  } else {
    handledError.statusCode = 500;
  }

  handledError.publicMessage = publicMessage;

  return next(handledError);
};

// ==========================================
// CONSULTAR PROMOCIONES ACTIVAS (PÚBLICO)
// ==========================================

const getPromotions = async (req, res, next) => {
  try {
    const filters = {
      status: 'active',
      endDate: { $gt: new Date() },
    };

    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.search) {
      const search = escapeRegex(req.query.search.trim());

      filters.title = {
        $regex: search,
        $options: 'i',
      };
    }

    const promotions = await Promotion.find(filters)
      .populate('merchant', 'name businessName')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: promotions.length,
      promotions,
    });
  } catch (error) {
    return forwardError(error, next, 'Error al consultar las promociones.');
  }
};

// ==========================================
// CONSULTAR UNA PROMOCIÓN Y REGISTRAR VISTA
// ==========================================

const getPromotionById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    const promotion = await Promotion.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'active',
        endDate: { $gt: new Date() },
      },
      {
        $inc: { viewCount: 1 },
      },
      {
        new: true,
      },
    ).populate('merchant', 'name businessName');

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada o no disponible.',
      });
    }

    return res.status(200).json({
      success: true,
      promotion,
    });
  } catch (error) {
    return forwardError(error, next, 'Error al consultar la promoción.');
  }
};

// ==========================================
// CONSULTAR PROMOCIONES DEL COMERCIO
// ==========================================

const getMyPromotions = async (req, res, next) => {
  try {
    const promotions = await Promotion.find({
      merchant: req.user._id,
    })
      .populate('merchant', 'name businessName')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: promotions.length,
      promotions,
    });
  } catch (error) {
    return forwardError(error, next, 'Error al consultar tus promociones.');
  }
};

// ==========================================
// PUBLICAR UNA PROMOCIÓN
// ==========================================

const createPromotion = async (req, res, next) => {
  try {
    const allowedFields = [
      'title',
      'description',
      'category',
      'originalPrice',
      'discountPrice',
      'imageUrl',
      'productUrl',
      'startDate',
      'endDate',
    ];

    const promotionData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        promotionData[field] = req.body[field];
      }
    });

    // El comerciante se asigna desde el usuario autenticado
    promotionData.merchant = req.user._id;

    const promotion = await Promotion.create(promotionData);

    return res.status(201).json({
      success: true,
      message: 'Promoción publicada correctamente',
      promotion,
    });
  } catch (error) {
    return forwardError(
      error,
      next,
      'No fue posible publicar la promoción. Verifica la información e inténtalo nuevamente.',
    );
  }
};

// ==========================================
// EDITAR UNA PROMOCIÓN PROPIA
// ==========================================

const updatePromotion = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    // El comerciante NO puede modificar el estado.
    // Los cambios de estado son exclusivos del administrador.
    const allowedFields = [
      'title',
      'description',
      'category',
      'originalPrice',
      'discountPrice',
      'imageUrl',
      'productUrl',
      'startDate',
      'endDate',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron campos válidos para actualizar.',
      });
    }

    const promotion = await Promotion.findOne({
      _id: req.params.id,
      merchant: req.user._id,
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada o no tienes permiso para editarla.',
      });
    }

    Object.assign(promotion, updates);

    await promotion.save();

    return res.status(200).json({
      success: true,
      message: 'Promoción actualizada correctamente',
      promotion,
    });
  } catch (error) {
    return forwardError(
      error,
      next,
      'Error al actualizar la promoción. Verifica la información e inténtalo nuevamente.',
    );
  }
};

// ==========================================
// REGISTRAR UN CLIC EN UNA PROMOCIÓN
// ==========================================

const recordPromotionClick = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    const promotion = await Promotion.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'active',
        endDate: { $gt: new Date() },
      },
      {
        $inc: { clickCount: 1 },
      },
      {
        new: true,
      },
    );

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada o no disponible.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Clic registrado correctamente',
      productUrl: promotion.productUrl,
    });
  } catch (error) {
    return forwardError(error, next, 'Error al registrar el clic.');
  }
};

// ==========================================
// ELIMINAR UNA PROMOCIÓN PROPIA
// ==========================================

const deletePromotion = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    const promotion = await Promotion.findOneAndDelete({
      _id: req.params.id,
      merchant: req.user._id,
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada o no tienes permiso para eliminarla.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Promoción eliminada correctamente',
    });
  } catch (error) {
    return forwardError(error, next, 'Error al eliminar la promoción.');
  }
};

// ==========================================
// ADMIN: CONSULTAR TODAS LAS PROMOCIONES
// ==========================================

const getAllPromotionsAdmin = async (req, res, next) => {
  try {
    const filters = {};

    if (req.query.status) {
      const allowedStatuses = ['active', 'paused', 'expired'];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: 'El estado de la promoción no es válido.',
        });
      }

      filters.status = req.query.status;
    }

    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.search && req.query.search.trim()) {
      const search = escapeRegex(req.query.search.trim());

      filters.title = {
        $regex: search,
        $options: 'i',
      };
    }

    const promotions = await Promotion.find(filters)
      .populate('merchant', 'name email businessName')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: promotions.length,
      promotions,
    });
  } catch (error) {
    return forwardError(
      error,
      next,
      'Error al consultar las promociones como administrador.',
    );
  }
};

// ==========================================
// ADMIN: ACTIVAR O PAUSAR UNA PROMOCIÓN
// ==========================================

const updatePromotionStatusAdmin = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    const { status } = req.body;

    if (!['active', 'paused'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'El estado debe ser active o paused.',
      });
    }

    const promotion = await Promotion.findById(req.params.id);

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada.',
      });
    }

    promotion.status = status;

    await promotion.save();

    return res.status(200).json({
      success: true,
      message:
        status === 'active'
          ? 'Promoción activada correctamente'
          : 'Promoción pausada correctamente',
      promotion,
    });
  } catch (error) {
    return forwardError(
      error,
      next,
      'Error al cambiar el estado de la promoción.',
    );
  }
};

// ==========================================
// ADMIN: ELIMINAR CUALQUIER PROMOCIÓN
// ==========================================

const deletePromotionAdmin = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido.',
      });
    }

    const promotion = await Promotion.findByIdAndDelete(req.params.id);

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'Promoción no encontrada.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Promoción eliminada por el administrador',
    });
  } catch (error) {
    return forwardError(error, next, 'Error al eliminar la promoción.');
  }
};

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
  getPromotions,
  getPromotionById,
  getMyPromotions,
  createPromotion,
  updatePromotion,
  recordPromotionClick,
  deletePromotion,
  getAllPromotionsAdmin,
  updatePromotionStatusAdmin,
  deletePromotionAdmin,
};
