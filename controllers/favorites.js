const mongoose = require('mongoose');
const User = require('../models/User');
const Promotion = require('../models/Promotion');

// CONSULTAR FAVORITOS
const getFavorites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'favorites',
      match: {
        status: 'active',
        endDate: { $gt: new Date() },
      },
      populate: {
        path: 'merchant',
        select: 'name businessName',
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró el usuario',
      });
    }

    return res.status(200).json({
      success: true,
      favorites: user.favorites,
    });
  } catch (error) {
    error.publicMessage = 'No fue posible consultar tus favoritos. Inténtalo nuevamente.';
    return next(error);
  }
};

// AGREGAR FAVORITO
const addFavorite = async (req, res, next) => {
  try {
    const { promotionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(promotionId)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido',
      });
    }

    const promotion = await Promotion.findOne({
      _id: promotionId,
      status: 'active',
      endDate: { $gt: new Date() },
    });

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: 'La promoción no existe o ya no está disponible',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $addToSet: { favorites: promotion._id },
      },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró el usuario',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Promoción agregada a favoritos',
    });
  } catch (error) {
    error.publicMessage = 'No fue posible agregar la promoción a favoritos. Inténtalo nuevamente.';
    return next(error);
  }
};

// ELIMINAR FAVORITO
const removeFavorite = async (req, res, next) => {
  try {
    const { promotionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(promotionId)) {
      return res.status(400).json({
        success: false,
        message: 'El identificador de la promoción no es válido',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $pull: { favorites: promotionId },
      },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró el usuario',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Promoción eliminada de favoritos',
    });
  } catch (error) {
    error.publicMessage = 'No fue posible eliminar la promoción de favoritos. Inténtalo nuevamente.';
    return next(error);
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};
