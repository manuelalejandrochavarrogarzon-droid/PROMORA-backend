const express = require('express');

const {
  getMerchantStatistics,
  getAdminStatistics,
} = require('../controllers/statistics');

const auth = require('../middlewares/auth');
const requireMerchant = require('../middlewares/requireMerchant');
const requireAdmin = require('../middlewares/requireAdmin');

const router = express.Router();

// Estadísticas del comercio autenticado
router.get('/merchant', auth, requireMerchant, getMerchantStatistics);

// Estadísticas generales (solo administrador)
router.get('/admin', auth, requireAdmin, getAdminStatistics);

module.exports = router;
