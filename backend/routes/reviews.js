const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM reviews ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { author, rating, text, visible = true } = req.body;
    if (!author || !rating) return res.status(400).json({ error: 'author and rating required' });
    const [result] = await db.query(
      'INSERT INTO reviews (author, rating, text, visible, date) VALUES (?,?,?,?,NOW())',
      [author, rating, text||'', visible ? 1 : 0]
    );
    const [rows] = await db.query('SELECT * FROM reviews WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { visible } = req.body;
    if (visible === undefined) return res.status(400).json({ error: 'visible required' });
    await db.query('UPDATE reviews SET visible=? WHERE id=?', [visible ? 1 : 0, req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM reviews WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
