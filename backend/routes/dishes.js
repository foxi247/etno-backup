const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/dishes?hidden=1
router.get('/', async (req, res, next) => {
  try {
    const includeHidden = req.query.hidden === '1';
    let sql = 'SELECT * FROM dishes';
    if (!includeHidden) sql += ' WHERE is_hidden = 0';
    sql += ' ORDER BY sort_order ASC, id ASC';
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (e) { next(e); }
});

// GET /api/dishes/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM dishes WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'not found' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// POST /api/dishes
router.post('/', async (req, res, next) => {
  try {
    const d = req.body;
    if (!d.name || !d.category_id) return res.status(400).json({ error: 'name and category_id required' });
    const [result] = await db.query(
      `INSERT INTO dishes
        (category_id, name, description, ingredients, price, old_price, weight, image,
         is_popular, is_new, is_sale, is_spicy, is_hidden, sort_order)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        d.category_id, d.name, d.description||'', d.ingredients||'',
        d.price||0, d.old_price||null, d.weight||'', d.image||'',
        d.is_popular?1:0, d.is_new?1:0, d.is_sale?1:0, d.is_spicy?1:0,
        d.is_hidden?1:0, d.sort_order||0,
      ]
    );
    const [rows] = await db.query('SELECT * FROM dishes WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

// PUT /api/dishes/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const d  = req.body;
    const allowed = ['category_id','name','description','ingredients','price','old_price',
                     'weight','image','is_popular','is_new','is_sale','is_spicy','is_hidden','sort_order'];
    const fields = [];
    const values = [];
    for (const key of allowed) {
      if (d[key] !== undefined) {
        fields.push(`${key}=?`);
        const bools = ['is_popular','is_new','is_sale','is_spicy','is_hidden'];
        values.push(bools.includes(key) ? (d[key] ? 1 : 0) : d[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ error: 'no fields to update' });
    values.push(id);
    await db.query(`UPDATE dishes SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/dishes/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM dishes WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
