/** /api/market — authenticated dashboard market endpoints. */
const express = require('express');
const marketController = require('../controllers/market.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/overview', marketController.overview);
router.get('/gainers', marketController.gainers);
router.get('/losers', marketController.losers);

module.exports = router;
