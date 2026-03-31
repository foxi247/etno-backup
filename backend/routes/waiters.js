const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM waiters ORDER BY id ASC');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, login, password, is_active = true, is_online = false } = req.body;
    if (!name || !login || !password)
      return res.status(400).json({ error: 'name, login and password required' });
    const [result] = await db.query(
      'INSERT INTO waiters (name, login, password, is_active, is_online) VALUES (?,?,?,?,?)',
      [name, login, password, is_active?1:0, is_online?1:0]
    );
    const [rows] = await db.query('SELECT * FROM waiters WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'login already exists' });
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const allowed = ['name','login','password','is_active','is_online'];
    const fields = []; const values = [];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields.push(`${key}=?`);
        const bools = ['is_active','is_online'];
        values.push(bools.includes(key) ? (req.body[key] ? 1 : 0) : req.body[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ error: 'no fields' });
    values.push(req.params.id);
    await db.query(`UPDATE waiters SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await db.query('DELETE FROM waiters WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
