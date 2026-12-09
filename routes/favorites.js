const express = require('express');

const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require('../controllers/favorites');

const auth = require('../middlewares/auth');

const router = express.Router();

router.get('/', auth, getFavorites);
router.post('/:promotionId', auth, addFavorite);
router.delete('/:promotionId', auth, removeFavorite);

module.exports = router;
