/**
 * POST /api/send-push
 * Отправляет Web Push уведомления всем онлайн-официантам
 */
const express  = require('express');
const router   = express.Router();
const db       = require('../db');
const webpush  = require('web-push');

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:admin@kaytagi.ru',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

router.post('/', async (req, res, next) => {
  try {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      return res.status(503).json({ error: 'Push notifications not configured' });
    }
    const { title, body, url } = req.body;
    if (!title) return res.status(400).json({ error: 'title required' });

    // Получаем все подписки онлайн-официантов
    const [rows] = await db.query(
      `SELECT ps.* FROM push_subscriptions ps
       JOIN waiters w ON w.id = ps.waiter_id
       WHERE w.is_online = 1`
    );

    const payload = JSON.stringify({ title, body: body||'', url: url||'/' });
    let sent = 0; let failed = 0;

    await Promise.allSettled(
      rows.map(async row => {
        try {
          const sub = typeof row.subscription === 'string'
            ? JSON.parse(row.subscription)
            : row.subscription;
          await webpush.sendNotification(sub, payload);
          sent++;
        } catch (e) {
          console.warn('[Push] Failed to send to waiter', row.waiter_id, e.message);
          // Удаляем просроченные подписки (410 Gone)
          if (e.statusCode === 410) {
            await db.query('DELETE FROM push_subscriptions WHERE id=?', [row.id]).catch(()=>{});
          }
          failed++;
        }
      })
    );

    res.json({ sent, failed });
  } catch (e) { next(e); }
});

module.exports = router;
