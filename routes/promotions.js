const router = require('express').Router();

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
} = require('../controllers/promotions');

const auth = require('../middlewares/auth');
const requireMerchant = require('../middlewares/requireMerchant');
const requireAdmin = require('../middlewares/requireAdmin');

const {
  validateCreatePromotion,
  validateUpdatePromotion,
  validatePromotionId,
  validateAdminPromotionStatus,
} = require('../middlewares/validation');

// Rutas exclusivas del administrador
router.get('/admin/all', auth, requireAdmin, getAllPromotionsAdmin);

router.patch(
  '/admin/:id/status',
  auth,
  requireAdmin,
  validateAdminPromotionStatus,
  updatePromotionStatusAdmin,
);

router.delete(
  '/admin/:id',
  auth,
  requireAdmin,
  validatePromotionId,
  deletePromotionAdmin,
);

// Rutas del comerciante
router.get('/my-promotions', auth, requireMerchant, getMyPromotions);

router.post(
  '/',
  auth,
  requireMerchant,
  validateCreatePromotion,
  createPromotion,
);

router.patch(
  '/:id',
  auth,
  requireMerchant,
  validatePromotionId,
  validateUpdatePromotion,
  updatePromotion,
);

router.delete(
  '/:id',
  auth,
  requireMerchant,
  validatePromotionId,
  deletePromotion,
);

// Rutas públicas
router.get('/', getPromotions);

router.post('/:id/click', validatePromotionId, recordPromotionClick);

router.get('/:id', validatePromotionId, getPromotionById);

module.exports = router;
