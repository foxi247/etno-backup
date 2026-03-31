const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/orders?today=1&status=new&from=2024-01-01T00:00:00&to=2024-01-31T23:59:59
router.get('/', async (req, res, next) => {
  try {
    const conditions = [];
    const values     = [];
    if (req.query.today === '1') {
      conditions.push('DATE(created_at) = CURDATE()');
    }
    if (req.query.status) {
      conditions.push('status=?');
      values.push(req.query.status);
    }
    if (req.query.from) {
      conditions.push('created_at >= ?');
      values.push(req.query.from.replace('T', ' ').replace('Z', ''));
    }
    if (req.query.to) {
      conditions.push('created_at <= ?');
      values.push(req.query.to.replace('T', ' ').replace('Z', ''));
    }
    const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
    const limit = req.query.limit ? parseInt(req.query.limit) : 1000;
    const [rows] = await db.query(
      `SELECT * FROM orders${where} ORDER BY created_at DESC LIMIT ?`,
      [...values, limit]
    );
    // Parse JSON items field
    const result = rows.map(r => ({
      ...r,
      items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items,
    }));
    res.json(result);
  } catch (e) { next(e); }
});

// GET /api/orders/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'not found' });
    const r = rows[0];
    res.json({ ...r, items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items });
  } catch (e) { next(e); }
});

// POST /api/orders
router.post('/', async (req, res, next) => {
  try {
    const { table_number, items, total, status = 'new', guest_session, comment } = req.body;
    if (!table_number || !items || !total)
      return res.status(400).json({ error: 'table_number, items and total required' });
    const itemsJson = typeof items === 'string' ? items : JSON.stringify(items);
    const [result] = await db.query(
      `INSERT INTO orders (table_number, items, total, status, guest_session, comment)
       VALUES (?,?,?,?,?,?)`,
      [table_number, itemsJson, total, status, guest_session||null, comment||null]
    );
    const [rows] = await db.query('SELECT * FROM orders WHERE id=?', [result.insertId]);
    const r = rows[0];
    res.status(201).json({ ...r, items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items });
  } catch (e) { next(e); }
});

// PUT /api/orders/:id  — общее обновление (rating, rating_comment и т.д.)
router.put('/:id', async (req, res, next) => {
  try {
    const allowed = ['rating','rating_comment','status','waiter_id','waiter_name',
                     'taken_at','delivered_at','closed_at'];
    const fields = []; const values = [];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields.push(`${key}=?`);
        values.push(req.body[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ error: 'no fields' });
    values.push(req.params.id);
    await db.query(`UPDATE orders SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// POST /api/orders/:id/take  — официант принимает заказ (атомарно)
router.post('/:id/take', async (req, res, next) => {
  try {
    const { waiter_id, waiter_name } = req.body;
    const [result] = await db.query(
      `UPDATE orders SET status='taken', waiter_id=?, waiter_name=?, taken_at=NOW()
       WHERE id=? AND status='new'`,
      [waiter_id, waiter_name, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(409).json({ error: 'Order already taken or not found' });
    }
    const [rows] = await db.query('SELECT * FROM orders WHERE id=?', [req.params.id]);
    const r = rows[0];
    res.json({ ...r, items: typeof r.items === 'string' ? JSON.parse(r.items) : r.items });
  } catch (e) { next(e); }
});

// POST /api/orders/:id/deliver
router.post('/:id/deliver', async (req, res, next) => {
  try {
    await db.query(
      `UPDATE orders SET status='delivered', delivered_at=NOW() WHERE id=?`,
      [req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// POST /api/orders/:id/close
router.post('/:id/close', async (req, res, next) => {
  try {
    await db.query(
      `UPDATE orders SET status='closed', closed_at=NOW() WHERE id=?`,
      [req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
