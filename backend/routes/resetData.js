/**
 * DELETE /api/reset-data
 * Удаляет все заказы, аналитику и вызовы официантов (данные меню и настройки не трогаются)
 */
const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.delete('/', async (req, res, next) => {
  try {
    await db.query('DELETE FROM analytics_events');
    await db.query('DELETE FROM waiter_calls');
    await db.query('DELETE FROM orders');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
