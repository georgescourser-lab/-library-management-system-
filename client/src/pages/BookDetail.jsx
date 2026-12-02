import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = ['cover-olive', 'cover-rust', 'cover-blue', 'cover-plum'];

function getCoverStyle(id = '') {
  const index = [...id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return coverStyles[index % coverStyles.length];
}

export default function BookDetail() {
  const { id } = useParams();
  const { books, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isSaved = book && books.some((savedBook) => savedBook.id === book.id);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setBook(null);

    getBook(id, { signal: controller.signal })
      .then(setBook)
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
  }, [id]);

  return (
    <div className="site-shell detail-shell">
      <main className="detail-main">
        <Link className="back-link" to="/">
          <span aria-hidden="true">←</span> ALL BOOKS
        </Link>

        {loading && (
          <div className="detail-loading" role="status" aria-live="polite">
            <span className="loading-spinner" />
            Finding your book...
          </div>
        )}

        {!loading && error && (
          <div className="state-card state-error detail-state" role="alert">
            <span className="state-symbol" aria-hidden="true">!</span>
            <h1>We couldn’t find that book.</h1>
            <p>{error}</p>
            <Link className="button button-outline" to="/">Return to the catalogue</Link>
          </div>
        )}

        {!loading && book && (
          <article className="detail-layout">
            <div className={`detail-cover ${getCoverStyle(book.id)}`} aria-hidden="true">
              <span className="detail-cover-label">THE READING ROOM · COLLECTION</span>
              <span className="detail-cover-title">{book.title}</span>
              <span className="detail-cover-divider" />
              <span className="detail-cover-author">{book.author}</span>
              <span className="detail-cover-emblem">✳</span>
            </div>

            <div className="detail-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" />
                {book.genre?.name || 'FROM THE COLLECTION'}
              </p>
              <h1>{book.title}</h1>
              <p className="detail-byline">Words by <span>{book.author}</span></p>

              <div className="detail-rule" />

              <p className="detail-intro">
                Some stories stay with you long after the last page. Discover
                this title from our collection and find out where it takes you.
              </p>

              <dl className="book-facts">
                <div>
                  <dt>GENRE</dt>
                  <dd>{book.genre?.name || 'Not specified'}</dd>
                </div>
                {book.genre?.description && (
                  <div>
                    <dt>ABOUT THE GENRE</dt>
                    <dd>{book.genre.description}</dd>
                  </div>
                )}
                <div>
                  <dt>ISBN</dt>
                  <dd>{book.isbn}</dd>
                </div>
                <div>
                  <dt>COLLECTION</dt>
                  <dd>{book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}</dd>
                </div>
              </dl>

              <Link className="button button-dark" to="/">
                Keep exploring <span aria-hidden="true">↗</span>
              </Link>
              <button
                className={`button button-outline detail-save-button${isSaved ? ' is-saved' : ''}`}
                type="button"
                onClick={() =>
                  isSaved ? removeBook(book.id) : addBook(book)
                }
                aria-pressed={Boolean(isSaved)}
              >
                {isSaved ? '♥ Saved to your list' : '＋ Add to reading list'}
              </button>
            </div>
          </article>
        )}
      </main>

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">THE READING ROOM</span>
        </Link>
        <span>MAKE YOURSELF AT HOME.</span>
        <Link to="/">BACK TO THE SHELVES ↑</Link>
      </footer>
    </div>
  );
}
