const express = require("express");

const {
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
} = require("../controllers/promotions");

const auth = require("../middlewares/auth");
const requireMerchant = require("../middlewares/requireMerchant");
const requireAdmin = require("../middlewares/requireAdmin");

const router = express.Router();

// ==========================================
// RUTAS DE ADMINISTRACIÓN
// ==========================================

router.get("/admin/all", auth, requireAdmin, getAllPromotionsAdmin);

router.patch(
  "/admin/:id/status",
  auth,
  requireAdmin,
  updatePromotionStatusAdmin,
);

router.delete("/admin/:id", auth, requireAdmin, deletePromotionAdmin);

// ==========================================
// RUTAS DE COMERCIANTES
// ==========================================

router.get("/my-promotions", auth, requireMerchant, getMyPromotions);

// ==========================================
// RUTAS PÚBLICAS
// ==========================================

router.get("/", getPromotions);

router.post("/:id/click", recordPromotionClick);

router.get("/:id", getPromotionById);

// ==========================================
// CREAR, ACTUALIZAR Y ELIMINAR
// ==========================================

router.post("/", auth, requireMerchant, createPromotion);

router.patch("/:id", auth, requireMerchant, updatePromotion);

router.delete("/:id", auth, requireMerchant, deletePromotion);

module.exports = router;
