/**
 * GET /api/data?hidden=1
 * Возвращает все данные за один запрос (используется при инициализации фронтенда)
 */
const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const includeHidden = req.query.hidden === '1';
    const dishSql = includeHidden
      ? 'SELECT * FROM dishes ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM dishes WHERE is_hidden=0 ORDER BY sort_order ASC, id ASC';

    const [[settings], categories, dishes, gallery, reviews, stoplist, promotions] = await Promise.all([
      db.query('SELECT * FROM settings WHERE id=1 LIMIT 1'),
      db.query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').then(r => r[0]),
      db.query(dishSql).then(r => r[0]),
      db.query('SELECT * FROM gallery ORDER BY sort_order ASC, id ASC').then(r => r[0]),
      db.query('SELECT * FROM reviews ORDER BY created_at DESC').then(r => r[0]),
      db.query('SELECT dish_id FROM stoplist').then(r => r[0]),
      db.query('SELECT * FROM promotions WHERE is_active=1 ORDER BY sort_order ASC, id ASC').then(r => r[0]),
    ]);

    res.json({
      settings:   settings[0] || {},
      categories,
      dishes,
      gallery,
      reviews,
      stoplist,
      promotions,
    });
  } catch (e) { next(e); }
});

module.exports = router;
