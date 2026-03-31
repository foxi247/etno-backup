const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM analytics_events ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { event_type, table_number, order_id, dish_id, dish_name, amount } = req.body;
    if (!event_type) return res.status(400).json({ error: 'event_type required' });
    await db.query(
      `INSERT INTO analytics_events (event_type, table_number, order_id, dish_id, dish_name, amount)
       VALUES (?,?,?,?,?,?)`,
      [event_type, table_number||null, order_id||null, dish_id||null, dish_name||null, amount||0]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
