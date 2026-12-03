/**
 * /api/stocks — market data endpoints (JWT required).
 * Static paths (`/`, `/search`) must be registered before `/:symbol`.
 */
const express = require('express');
const stockController = require('../controllers/stock.controller');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { listStocksSchema, searchSchema, historySchema } = require('../validators/stock.validator');

const router = express.Router();

// Static routes before dynamic :symbol
router.get('/', authenticate, validate(listStocksSchema, 'query'), stockController.list);
router.get('/search', authenticate, validate(searchSchema, 'query'), stockController.search);
router.get('/:symbol/history', authenticate, validate(historySchema, 'query'), stockController.history);
router.get('/:symbol', authenticate, stockController.detail);

module.exports = router;
