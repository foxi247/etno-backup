const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/push-subscriptions
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM push_subscriptions');
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /api/push-subscriptions
router.post('/', async (req, res, next) => {
  try {
    const { waiter_id, subscription, user_agent = '' } = req.body;
    if (!waiter_id || !subscription)
      return res.status(400).json({ error: 'waiter_id and subscription required' });
    const subJson = typeof subscription === 'string' ? subscription : JSON.stringify(subscription);
    // Upsert: replace existing subscription for this waiter
    await db.query(
      `INSERT INTO push_subscriptions (waiter_id, subscription, user_agent)
       VALUES (?,?,?)
       ON DUPLICATE KEY UPDATE subscription=VALUES(subscription), user_agent=VALUES(user_agent)`,
      [waiter_id, subJson, user_agent]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/push-subscriptions/waiter/:waiterId
router.delete('/waiter/:waiterId', async (req, res, next) => {
  try {
    await db.query('DELETE FROM push_subscriptions WHERE waiter_id=?', [req.params.waiterId]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
