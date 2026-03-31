const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET /api/settings
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM settings WHERE id = 1 LIMIT 1');
    res.json(rows[0] || {});
  } catch (e) { next(e); }
});

// PUT /api/settings
router.put('/', async (req, res, next) => {
  try {
    const s = req.body;
    await db.query(
      `UPDATE settings SET
        phone=?, whatsapp=?, telegram=?, address=?, hours=?, map_url=?,
        tagline=?, herodesc=?, about1=?, about2=?, about3=?,
        hero_img=?, about_img=?, admin_email=?, admin_pass=?,
        waiters_enabled=?, intro_logo=?, intro_sub=?,
        open_time=?, close_time=?, tables_count=?,
        meta_title=?, meta_desc=?,
        hero_eyebrow=?,
        footer_logo=?, footer_tagline=?, footer_copy=?,
        footer_nav1=?, footer_nav2=?, footer_nav3=?, footer_nav4=?, footer_nav5=?,
        hm_nav1=?, hm_nav2=?, hm_nav3=?, hm_nav4=?, hm_nav5=?,
        hm_call=?, hm_wa=?,
        seo_og_title=?, seo_og_desc=?, seo_og_image=?,
        seo_keywords=?, seo_robots=?, seo_canonical=?, seo_jsonld=?
      WHERE id = 1`,
      [
        s.phone||'', s.whatsapp||'', s.telegram||'', s.address||'', s.hours||'', s.map_url||'',
        s.tagline||'', s.herodesc||'', s.about1||'', s.about2||'', s.about3||'',
        s.hero_img||'', s.about_img||'', s.admin_email||'', s.admin_pass||'',
        s.waiters_enabled !== false ? 1 : 0,
        s.intro_logo||'', s.intro_sub||'',
        s.open_time||null, s.close_time||null, s.tables_count||10,
        s.meta_title||'', s.meta_desc||'',
        s.hero_eyebrow||'',
        s.footer_logo||'', s.footer_tagline||'', s.footer_copy||'',
        s.footer_nav1||'', s.footer_nav2||'', s.footer_nav3||'', s.footer_nav4||'', s.footer_nav5||'',
        s.hm_nav1||'', s.hm_nav2||'', s.hm_nav3||'', s.hm_nav4||'', s.hm_nav5||'',
        s.hm_call||'', s.hm_wa||'',
        s.seo_og_title||'', s.seo_og_desc||'', s.seo_og_image||'',
        s.seo_keywords||'', s.seo_robots||'index, follow', s.seo_canonical||'', s.seo_jsonld||'',
      ]
    );
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
