const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM gallery ORDER BY sort_order ASC, id ASC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { url, span = '' } = req.body;
    if (!url) return res.status(400).json({ error: 'url required' });
    const [result] = await db.query(
      'INSERT INTO gallery (url, span, sort_order) VALUES (?, ?, 0)',
      [url, span]
    );
    const [rows] = await db.query('SELECT * FROM gallery WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { url, span, sort_order } = req.body;
    const fields = []; const values = [];
    if (url !== undefined)        { fields.push('url=?');        values.push(url); }
    if (span !== undefined)       { fields.push('span=?');       values.push(span); }
    if (sort_order !== undefined) { fields.push('sort_order=?'); values.push(sort_order); }
    if (!fields.length) return res.status(400).json({ error: 'no fields' });
    values.push(req.params.id);
    await db.query(`UPDATE gallery SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM gallery WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
