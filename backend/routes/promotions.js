const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const onlyActive = req.query.active === '1';
    let sql = 'SELECT * FROM promotions';
    if (onlyActive) sql += ' WHERE is_active = 1';
    sql += ' ORDER BY sort_order ASC, id ASC';
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const d = req.body;
    if (!d.title) return res.status(400).json({ error: 'title required' });
    const [result] = await db.query(
      'INSERT INTO promotions (title, description, image, badge_text, is_active, sort_order) VALUES (?,?,?,?,?,?)',
      [d.title, d.description||'', d.image||'', d.badge_text||'', d.is_active!==false?1:0, d.sort_order||0]
    );
    const [rows] = await db.query('SELECT * FROM promotions WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const d = req.body;
    const allowed = ['title','description','image','badge_text','is_active','sort_order'];
    const fields = []; const values = [];
    for (const key of allowed) {
      if (d[key] !== undefined) {
        fields.push(`${key}=?`);
        values.push(key === 'is_active' ? (d[key] ? 1 : 0) : d[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ error: 'no fields' });
    values.push(req.params.id);
    await db.query(`UPDATE promotions SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM promotions WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
