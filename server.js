require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/search', async (req, res) => {
  const query = (req.query.query || '').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(req.query.per_page, 10) || 20, 1), 20);

  if (!query) {
    return res.status(400).json({ error: 'Missing required query parameter: query' });
  }

  try {
    const offset = (page - 1) * perPage;

    const { data } = await axios.get(COMMONS_API, {
      params: {
        action: 'query',
        format: 'json',
        origin: '*',
        generator: 'search',
        gsrsearch: `${query} filetype:bitmap`,
        gsrnamespace: 6,
        gsrlimit: perPage,
        gsroffset: offset,
        prop: 'imageinfo',
        iiprop: 'url|mime|extmetadata',
        iiurlwidth: 400, // thumbnail width
      },
      headers: {
        // Wikimedia requires a descriptive User-Agent
        'User-Agent': 'ImageBox/1.0 (https://github.com/tjdev7/ImageBox)',
      },
      timeout: 15000,
    });

    const pages = data.query?.pages || {};
    const results = Object.values(pages).filter(p => p.imageinfo?.[0]?.thumburl);

    const photos = results.map(p => {
      const info = p.imageinfo[0];
      return {
        id: p.pageid,
        src: {
          medium: info.thumburl || info.url,
          original: info.url,
        },
        alt: p.title.replace('File:', '') || 'Wikimedia image',
      };
    });

    const hasMore = Boolean(data.continue);

    res.json({
      photos,
      total_results: photos.length + offset,
      next_page: hasMore ? page + 1 : null,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    console.error(`[wikimedia proxy] ${status} — ${err.message}`);
    res.status(status).json({ error: err.message || 'Upstream error' });
  }
});

app.listen(PORT, () => {
  console.log(`✔ ImageBox Wikimedia proxy listening on http://localhost:${PORT}`);
});