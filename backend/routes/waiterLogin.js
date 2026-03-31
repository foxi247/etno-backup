/**
 * POST /api/waiter-login
 * Аутентификация официанта
 */
const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.post('/', async (req, res, next) => {
  try {
    const { login, password } = req.body;
    if (!login || !password) return res.status(400).json({ error: 'login and password required' });
    const [rows] = await db.query(
      'SELECT * FROM waiters WHERE login=? AND password=? AND is_active=1 LIMIT 1',
      [login, password]
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
