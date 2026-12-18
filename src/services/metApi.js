import axios from 'axios';

const WIKIMEDIA_URL = 'https://commons.wikimedia.org/w/api.php';

export async function searchImages(query, page = 1, { signal } = {}) {
  const perPage = 20;
  const offset = (page - 1) * perPage;

  const { data } = await axios.get(WIKIMEDIA_URL, {
    params: {
      action: 'query',
      format: 'json',
      origin: '*', // Required for CORS from the browser
      generator: 'search',
      gsrsearch: `${query} filetype:bitmap`,
      gsrnamespace: 6, // File namespace
      gsrlimit: perPage,
      gsroffset: offset,
      prop: 'imageinfo',
      iiprop: 'url|mime',
      iiurlwidth: 400, // Thumbnail width for the grid
    },
    signal,
    timeout: 15000,
  });

  const pages = data.query?.pages || {};
  const results = Object.values(pages).filter(
    p => p.imageinfo?.[0]?.thumburl
  );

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

  return {
    photos,
    total_results: photos.length + offset,
    next_page: hasMore ? page + 1 : null,
  };
}