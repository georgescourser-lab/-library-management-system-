import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onSearch(value.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [value, onSearch]);

  return (
    <label className="search-field">
      <svg
        aria-hidden="true"
        className="search-icon"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <span className="sr-only">Search books by title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author..."
        autoComplete="off"
      />
      {value && (
        <button
          className="search-clear"
          type="button"
          aria-label="Clear search"
          onClick={() => setValue('')}
        >
          ×
        </button>
      )}
      <kbd className="search-hint">LIVE SEARCH</kbd>
    </label>
  );
}
