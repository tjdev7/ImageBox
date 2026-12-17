import axios from 'axios';

const API_BASE = process.env.PEXELS_SECRET_KEY || '';

export async function searchImages(query, page = 1, { signal } = {}) {
  const { data } = await axios.get(`${API_BASE}/api/search`, {
    params: { query, page },
    signal,
  });
  return data;
}