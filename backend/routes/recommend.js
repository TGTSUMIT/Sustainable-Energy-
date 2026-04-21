/**
 * routes/recommend.js
 * POST /api/recommend — main recommendation endpoint
 */

const express = require('express');
const router  = express.Router();
const { recommend } = require('../controllers/recommendController');
const { optionalAuth } = require('../middleware/authMiddleware');

// optionalAuth attaches user if logged in, but doesn't block anonymous requests
router.post('/', optionalAuth, recommend);

module.exports = router;
