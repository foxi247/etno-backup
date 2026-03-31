const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /api/categories
router.post('/', async (req, res, next) => {
  try {
    const { name, is_active = true } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'name required' });
    const [result] = await db.query(
      'INSERT INTO categories (name, is_active, sort_order) VALUES (?, ?, 0)',
      [name.trim(), is_active ? 1 : 0]
    );
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

// PUT /api/categories/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, is_active, sort_order } = req.body;
    const fields = [];
    const values = [];
    if (name !== undefined)       { fields.push('name=?');       values.push(name); }
    if (is_active !== undefined)  { fields.push('is_active=?');  values.push(is_active ? 1 : 0); }
    if (sort_order !== undefined) { fields.push('sort_order=?'); values.push(sort_order); }
    if (!fields.length) return res.status(400).json({ error: 'no fields to update' });
    values.push(id);
    await db.query(`UPDATE categories SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    await db.query('DELETE FROM categories WHERE id=?', [id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
