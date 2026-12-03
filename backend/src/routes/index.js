/** API router mount — all paths are relative to `/api`. */
const express = require('express');
const authRoutes = require('./auth.routes');
const marketRoutes = require('./market.routes');
const stockRoutes = require('./stock.routes');
const watchlistRoutes = require('./watchlist.routes');
const healthController = require('../controllers/health.controller');

const router = express.Router();

router.get('/health', healthController.health);
router.use('/auth', authRoutes);
router.use('/market', marketRoutes);
router.use('/stocks', stockRoutes);
router.use('/watchlist', watchlistRoutes);

module.exports = router;
