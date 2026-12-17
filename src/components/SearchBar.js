import React, { useState, useEffect } from 'react';
import InfiniteScroll from 'react-infinite-scroller';
import { useDebounce } from '../hooks/useDebounce';
import { searchImages } from '../services/PexelsApi';
import { DEBOUNCE_DELAY, DEFAULT_SEARCH } from '../constants';

function SearchBar() {
  const [data, setData] = useState([]);
  const [inputValue, setInputValue] = useState(DEFAULT_SEARCH);
  const [searchTerm, setSearchTerm] = useState(DEFAULT_SEARCH);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const debouncedInput = useDebounce(inputValue, DEBOUNCE_DELAY);

  useEffect(() => {
    const trimmed = debouncedInput.trim();
    if (trimmed && trimmed !== searchTerm) {
      setSearchTerm(trimmed);
      setData([]);
      setPage(1);
      setHasMore(true);
      setError(null);
    }
  }, [debouncedInput, searchTerm]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await searchImages(searchTerm, page, {
          signal: controller.signal,
        });
        if (cancelled) return;

        // --- FIXED: Pexels uses `photos`, not `results` ---
        const results = result.photos || [];
        setData(prev => (page === 1 ? results : [...prev, ...results]));
        
        // --- FIXED: Pexels uses `next_page`, not `total_pages` ---
        setHasMore(Boolean(result.next_page));
        
      } catch (err) {
        if (cancelled) return;
        if (err.name === 'CanceledError' || err.name === 'AbortError') return;
        console.error('Search failed:', err);
        setError('Failed to load images. Please check your connection and try again.');
        setHasMore(false);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [searchTerm, page]);

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      const trimmed = inputValue.trim();
      if (trimmed && trimmed !== searchTerm) {
        setSearchTerm(trimmed);
        setData([]);
        setPage(1);
        setHasMore(true);
        setError(null);
      }
    }
  };

  const loadMore = () => {
    if (!isLoading && hasMore) setPage(p => p + 1);
  };

  const showInitialLoader = isLoading && data.length === 0;

  return (
    <div className="search-bar">
      <div className="search-container">
        <input
          type="search"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search high-resolution images…"
          aria-label="Search images"
          autoComplete="off"
        />
      </div>

      {showInitialLoader && (
        <div className="loading" role="status" aria-live="polite">
          Loading…
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {!error && data.length > 0 && (
        <InfiniteScroll
          pageStart={0}
          loadMore={loadMore}
          hasMore={hasMore}
          loader={
            <div className="loading" key="loader" role="status">
              Loading…
            </div>
          }
        >
          {data.map(image => (
            <img
              key={image.id}
              // --- FIXED: Pexels uses `src.medium` instead of `urls.small` ---
              src={image.src.medium} 
              // --- FIXED: Pexels uses `alt` instead of `alt_description` ---
              alt={image.alt || 'Pexels photo'} 
              loading="lazy"
            />
          ))}
        </InfiniteScroll>
      )}

      {!error && !isLoading && data.length === 0 && searchTerm && (
        <div className="empty-state">No images found for “{searchTerm}”.</div>
      )}
    </div>
  );
}

export default SearchBar;