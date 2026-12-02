const mongoose = require("mongoose");
const Promotion = require("../models/Promotion");
const User = require("../models/User");

// ==========================================
// ESTADÍSTICAS GENERALES DEL COMERCIO
// ==========================================

const getMerchantStatistics = async (req, res) => {
  try {
    const merchantId = new mongoose.Types.ObjectId(req.user._id);

    const statistics = await Promotion.aggregate([
      {
        $match: {
          merchant: merchantId,
        },
      },
      {
        $group: {
          _id: null,
          totalPromotions: { $sum: 1 },

          activePromotions: {
            $sum: {
              $cond: [{ $eq: ["$status", "active"] }, 1, 0],
            },
          },

          pausedPromotions: {
            $sum: {
              $cond: [{ $eq: ["$status", "paused"] }, 1, 0],
            },
          },

          expiredPromotions: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$status", "expired"] },
                    { $lte: ["$endDate", new Date()] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          totalViews: {
            $sum: { $ifNull: ["$viewCount", 0] },
          },

          totalClicks: {
            $sum: { $ifNull: ["$clickCount", 0] },
          },
        },
      },
    ]);

    const result = statistics[0] || {
      totalPromotions: 0,
      activePromotions: 0,
      pausedPromotions: 0,
      expiredPromotions: 0,
      totalViews: 0,
      totalClicks: 0,
    };

    const clickRate =
      result.totalViews > 0
        ? Number(((result.totalClicks / result.totalViews) * 100).toFixed(2))
        : 0;

    delete result._id;

    return res.status(200).json({
      success: true,
      statistics: {
        ...result,
        clickRate,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error al consultar las estadísticas del comercio",
      error: error.message,
    });
  }
};

// ==========================================
// ESTADÍSTICAS GENERALES DEL ADMINISTRADOR
// ==========================================

const getAdminStatistics = async (req, res) => {
  try {
    const now = new Date();

    // Consultar usuarios por tipo
    const userStatistics = await User.aggregate([
      {
        $group: {
          _id: "$role",
          total: { $sum: 1 },
        },
      },
    ]);

    const userCounts = {
      totalUsers: 0,
      totalCustomers: 0,
      totalMerchants: 0,
      totalAdmins: 0,
    };

    userStatistics.forEach((item) => {
      userCounts.totalUsers += item.total;

      if (item._id === "customer") {
        userCounts.totalCustomers = item.total;
      }

      if (item._id === "merchant") {
        userCounts.totalMerchants = item.total;
      }

      if (item._id === "admin") {
        userCounts.totalAdmins = item.total;
      }
    });

    // Consultar estadísticas de promociones
    const promotionStatistics = await Promotion.aggregate([
      {
        $group: {
          _id: null,

          totalPromotions: {
            $sum: 1,
          },

          activePromotions: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", "active"] },
                    { $gt: ["$endDate", now] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          pausedPromotions: {
            $sum: {
              $cond: [{ $eq: ["$status", "paused"] }, 1, 0],
            },
          },

          expiredPromotions: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$status", "expired"] },
                    { $lte: ["$endDate", now] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          totalViews: {
            $sum: { $ifNull: ["$viewCount", 0] },
          },

          totalClicks: {
            $sum: { $ifNull: ["$clickCount", 0] },
          },
        },
      },
    ]);

    const promotionCounts = promotionStatistics[0] || {
      totalPromotions: 0,
      activePromotions: 0,
      pausedPromotions: 0,
      expiredPromotions: 0,
      totalViews: 0,
      totalClicks: 0,
    };

    delete promotionCounts._id;

    const clickRate =
      promotionCounts.totalViews > 0
        ? Number(
            (
              (promotionCounts.totalClicks / promotionCounts.totalViews) *
              100
            ).toFixed(2),
          )
        : 0;

    return res.status(200).json({
      success: true,
      statistics: {
        ...userCounts,
        ...promotionCounts,
        clickRate,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error al consultar las estadísticas generales",
      error: error.message,
    });
  }
};

module.exports = {
  getMerchantStatistics,
  getAdminStatistics,
};
