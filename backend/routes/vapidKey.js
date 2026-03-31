const express = require('express');
const router  = express.Router();

// GET /api/vapid-public-key
router.get('/', (req, res) => {
  const key = process.env.VAPID_PUBLIC_KEY || '';
  res.json({ publicKey: key });
});

module.exports = router;
