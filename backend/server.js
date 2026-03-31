require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');

const app = express();

// ── CORS ──────────────────────────────────────────────────────
const allowedOrigins = (process.env.FRONTEND_URL || '*').split(',').map(s => s.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));

// ── ROUTES ────────────────────────────────────────────────────
app.use('/api/settings',        require('./routes/settings'));
app.use('/api/categories',      require('./routes/categories'));
app.use('/api/dishes',          require('./routes/dishes'));
app.use('/api/gallery',         require('./routes/gallery'));
app.use('/api/reviews',         require('./routes/reviews'));
app.use('/api/promotions',      require('./routes/promotions'));
app.use('/api/stoplist',        require('./routes/stoplist'));
app.use('/api/waiters',         require('./routes/waiters'));
app.use('/api/push-subscriptions', require('./routes/push'));
app.use('/api/waiter-calls',    require('./routes/waiterCalls'));
app.use('/api/orders',          require('./routes/orders'));
app.use('/api/analytics-events', require('./routes/analytics'));
app.use('/api/data',            require('./routes/data'));
app.use('/api/send-push',       require('./routes/sendPush'));
app.use('/api/reset-data',      require('./routes/resetData'));
app.use('/api/vapid-public-key', require('./routes/vapidKey'));
app.use('/api/waiter-login',    require('./routes/waiterLogin'));

// ── СТАТИКА (фронтенд) ────────────────────────────────────────
const staticDir = path.join(__dirname, '..');
app.use(express.static(staticDir));
// SPA: любой неизвестный GET → index.html
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

// ── ОШИБКИ ────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Kaytagi backend started on port ${PORT}`));
