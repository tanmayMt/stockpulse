/** /api/watchlist — all routes require authentication (user-scoped data). */
const express = require('express');
const watchlistController = require('../controllers/watchlist.controller');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { watchlistAddSchema } = require('../validators/stock.validator');

const router = express.Router();

router.use(authenticate);
router.get('/', watchlistController.list);
router.post('/', validate(watchlistAddSchema), watchlistController.add);
router.delete('/:symbol', watchlistController.remove);

module.exports = router;
