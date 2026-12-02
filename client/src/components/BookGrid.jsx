import { useEffect, useMemo, useState } from 'react';
import { getBooks } from '../api.js';
import BookCard from './BookCard.jsx';

function LoadingGrid() {
  return (
    <div className="book-grid" aria-label="Loading books" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-cover" />
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-medium" />
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    getBooks({ genreId, search, signal: controller.signal })
      .then((result) => {
        setBooks(Array.isArray(result.data) ? result.data : []);
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(
    () =>
      [...books].sort((first, second) =>
        first[sortBy].localeCompare(second[sortBy], undefined, {
          sensitivity: 'base',
        }),
      ),
    [books, sortBy],
  );

  if (loading) {
    return <LoadingGrid />;
  }

  if (error) {
    return (
      <div className="state-card state-error" role="alert">
        <span className="state-symbol" aria-hidden="true">!</span>
        <h2>We couldn’t load the shelves.</h2>
        <p>{error}</p>
        <button className="button button-outline" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-card">
        <span className="state-symbol" aria-hidden="true">⌕</span>
        <h2>No books found</h2>
        <p>Try another search or choose a different genre.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
