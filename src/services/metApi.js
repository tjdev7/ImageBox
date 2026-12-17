import axios from 'axios';

// In dev, package.json "proxy" forwards /api/* to localhost:5000.
// In prod, set REACT_APP_API_URL to your deployed backend URL.
const API_BASE = process.env.REACT_APP_API_URL || '';

export async function searchImages(query, page = 1, { signal } = {}) {
  const { data } = await axios.get(`${API_BASE}/api/search`, {
    params: { query, page },
    signal,
  });
  return data; // { photos, total_results, total_pages, page, next_page }
}