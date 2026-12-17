import React, { useState, useEffect, useRef } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { searchImages } from '../services/metApi';
import { DEBOUNCE_DELAY, DEFAULT_SEARCH } from '../constants';

function SearchBar() {
  const [data, setData] = useState([]);
  const [inputValue, setInputValue] = useState(DEFAULT_SEARCH);
  const [searchTerm, setSearchTerm] = useState(DEFAULT_SEARCH);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const isFetchingRef = useRef(false);
  const sentinelRef = useRef(null);

  const debouncedInput = useDebounce(inputValue, DEBOUNCE_DELAY);

  // Debounced input -> active search term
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

  // Fetch whenever searchTerm or page changes
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    isFetchingRef.current = true;

    (async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await searchImages(searchTerm, page, {
          signal: controller.signal,
        });
        if (cancelled) return;

        const results = result.photos || [];
        setData(prev => (page === 1 ? results : [...prev, ...results]));
        setHasMore(Boolean(result.next_page));
      } catch (err) {
        if (cancelled) return;
        if (err.name === 'CanceledError' || err.name === 'AbortError') return;
        console.error('Search failed:', err);
        setError('Failed to load images. Please check your connection and try again.');
        setHasMore(false);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          isFetchingRef.current = false;
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [searchTerm, page]);

  // Native infinite scroll
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isLoading || error) return;

    const observer = new IntersectionObserver(
      entries => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !isFetchingRef.current
        ) {
          setPage(p => p + 1);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isLoading, error, data.length]);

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

  const showInitialLoader = isLoading && data.length === 0;

  return (
    <div className="search-bar">
      <div className="search-container">
        <input
          className="SearchBar input"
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
        <div className="image-grid">
          {data.map(image => (
            <a
              key={image.id}
              href={image.src.original}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={image.src.medium}
                alt={image.alt || 'Image'}
                loading="lazy"
              />
            </a>
          ))}
          {hasMore && (
            <div
              ref={sentinelRef}
              style={{ gridColumn: '1 / -1', height: 1 }}
              aria-hidden="true"
            />
          )}
        </div>
      )}

      {isLoading && data.length > 0 && (
        <div className="loading" role="status" aria-live="polite">
          Loading more…
        </div>
      )}

      {!error && !isLoading && data.length === 0 && searchTerm && (
        <div className="empty-state">No images found for “{searchTerm}”.</div>
      )}
    </div>
  );
}

export default SearchBar;