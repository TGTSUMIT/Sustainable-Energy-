/**
 * routes/history.js
 * GET /api/history        — all queries (paginated)
 * GET /api/history/:id    — single query by ID
 * GET /api/history/mine   — queries for logged-in user
 * DELETE /api/history/:id — delete a query
 */

const express = require('express');
const router  = express.Router();
const Query   = require('../models/Query');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

// GET /api/history — recent 20 queries (public, for demo)
router.get('/', async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [queries, total] = await Promise.all([
      Query.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      Query.countDocuments(),
    ]);

    res.json({ success: true, queries, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// GET /api/history/mine — queries for authenticated user
router.get('/mine', protect, async (req, res) => {
  try {
    const queries = await Query.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-__v');
    res.json({ success: true, queries });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch your history' });
  }
});

// GET /api/history/:id
router.get('/:id', async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ error: 'Query not found' });
    res.json({ success: true, query });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch query' });
  }
});

// DELETE /api/history/:id  (protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ error: 'Query not found' });

    // Only owner or admin can delete
    if (String(query.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this record' });
    }

    await query.deleteOne();
    res.json({ success: true, message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

module.exports = router;
