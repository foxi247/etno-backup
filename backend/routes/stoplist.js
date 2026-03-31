const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM stoplist');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { dish_id, reason = '' } = req.body;
    if (!dish_id) return res.status(400).json({ error: 'dish_id required' });
    // Upsert: если уже в стоп-листе — обновить причину
    await db.query(
      'INSERT INTO stoplist (dish_id, reason) VALUES (?,?) ON DUPLICATE KEY UPDATE reason=VALUES(reason)',
      [dish_id, reason]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/stoplist/dish/:dishId
router.delete('/dish/:dishId', async (req, res, next) => {
  try {
    await db.query('DELETE FROM stoplist WHERE dish_id=?', [req.params.dishId]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
