const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/waiter-calls?status=pending
router.get('/', async (req, res, next) => {
  try {
    const status = req.query.status;
    let sql = 'SELECT * FROM waiter_calls';
    const values = [];
    if (status) { sql += ' WHERE status=?'; values.push(status); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, values);
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /api/waiter-calls
router.post('/', async (req, res, next) => {
  try {
    const { table_number, message = 'Вызов официанта', status = 'pending' } = req.body;
    if (!table_number) return res.status(400).json({ error: 'table_number required' });
    const [result] = await db.query(
      'INSERT INTO waiter_calls (table_number, message, status) VALUES (?,?,?)',
      [table_number, message, status]
    );
    const [rows] = await db.query('SELECT * FROM waiter_calls WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

// PUT /api/waiter-calls/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'status required' });
    await db.query('UPDATE waiter_calls SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
