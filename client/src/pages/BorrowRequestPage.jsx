import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const REQUESTS_KEY = 'borrowRequests';

function saveBorrowRequest(books) {
  const existing = JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
  if (!Array.isArray(existing)) {
    throw new Error('Saved borrowing requests are invalid. Please clear the local request data and try again.');
  }
  existing.push({
    requestedAt: new Date().toISOString(),
    bookIds: books.map((book) => book.id),
    titles: books.map((book) => book.title),
  });
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(existing));
}

export default function BorrowRequestPage() {
  const { books } = useReadingList();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!books.length) {
      setError('Add at least one book to your reading list before requesting a borrow.');
      return;
    }

    try {
      saveBorrowRequest(books);
      setMessage(
        'Your request is saved on this device only. The backend does not currently have a borrowing endpoint, so it has not been sent to the library.',
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="content-page">
      <Link className="back-link" to="/reading-list">← YOUR READING LIST</Link>
      <div className="section-heading page-heading">
        <div>
          <p className="eyebrow">ONE STEP CLOSER</p>
          <h1>Borrow request<span>.</span></h1>
        </div>
      </div>
      {books.length ? (
        <form className="request-card" onSubmit={handleSubmit}>
          <p className="request-label">BOOKS IN THIS REQUEST</p>
          <ul className="request-book-list">
            {books.map((book) => (
              <li key={book.id}>
                <span>{book.title}</span>
                <span>by {book.author}</span>
              </li>
            ))}
          </ul>
          <p className="local-only-note">
            Borrowing requests are not connected to the backend yet. Submitting
            stores a local draft on this device; it does not reserve copies.
          </p>
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit">
            Save request draft <span aria-hidden="true">→</span>
          </button>
        </form>
      ) : (
        <div className="state-card">
          <span className="state-symbol" aria-hidden="true">♡</span>
          <h2>Your reading list is empty.</h2>
          <p>Add a book before starting a borrow request.</p>
          <Link className="button button-dark" to="/">Browse books <span aria-hidden="true">→</span></Link>
        </div>
      )}
    </main>
  );
}
