import { useState } from 'react';
import { Link } from 'react-router-dom';
import { postApiData } from '../api.js';
import { getAuthToken } from '../auth.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BorrowRequestPage() {
  const { books } = useReadingList();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!books.length) {
      setError('Add at least one book to your reading list before requesting a borrow.');
      return;
    }

    setSubmitting(true);
    try {
      const request = await postApiData(
        '/borrow-requests',
        { bookIds: books.map((book) => book.id) },
        { token: getAuthToken() },
      );
      setMessage(`Borrow request submitted. Reference: ${request.id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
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
            Your request will be sent to the library for review. A request is
            not approved until a librarian updates its status.
          </p>
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit borrow request'} <span aria-hidden="true">→</span>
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
