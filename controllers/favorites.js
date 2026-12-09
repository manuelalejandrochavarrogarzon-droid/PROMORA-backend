const mongoose = require('mongoose');
const User = require('../models/User');
const Promotion = require('../models/Promotion');

// CONSULTAR FAVORITOS
const getFavorites = async (req, res) => {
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
    return res.status(500).json({
      success: false,
      message: 'Error al consultar los favoritos',
      error: error.message,
    });
  }
};

// AGREGAR FAVORITO
const addFavorite = async (req, res) => {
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
    return res.status(500).json({
      success: false,
      message: 'Error al agregar la promoción a favoritos',
      error: error.message,
    });
  }
};

// ELIMINAR FAVORITO
const removeFavorite = async (req, res) => {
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
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar la promoción de favoritos',
      error: error.message,
    });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};
