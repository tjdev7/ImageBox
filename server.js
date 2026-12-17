require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

const PEXELS_URL = 'https://www.pexels.com/search/photos/';
const API_KEY = process.env.PEXELS_SECRET_KEY;

if (!API_KEY) {
  console.error('✖ Missing PEXELS_SECRET_KEY. Add it to .env before starting.');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/search', async (req, res) => {
  const query = (req.query.query || '').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(req.query.per_page, 10) || 20, 1), 30);

  if (!query) {
    return res.status(400).json({ error: 'Missing required query parameter: query' });
  }

  try {
    const { data } = await axios.get(PEXELS_URL, {
      params: { query, page, per_page: perPage },
      headers: {
      Authorization: API_KEY,
      'User-Agent': 'ImageBox/1.0 (https://github.com/tjdev7/ImageBox)', 
      },
      timeout: 10000,
    });
    res.json(data);
  } catch (err) {
    const status = err.response?.status || 500;
    const message =
      err.response?.data?.errors?.[0] ||
      err.response?.data?.error ||
      err.message ||
      'Upstream error';
    console.error(`[proxy] ${status} — ${message}`);
    res.status(status).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`✔ ImageBox proxy listening on http://localhost:${PORT}`);
});