import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  return (
    <main className="content-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR PERSONAL SHELF</p>
          <h1>Reading list<span>.</span></h1>
        </div>
        {books.length > 0 && (
          <button className="text-button" type="button" onClick={clearList}>
            Clear list
          </button>
        )}
      </div>

      {books.length === 0 ? (
        <div className="state-card">
          <span className="state-symbol" aria-hidden="true">♡</span>
          <h2>Your list is waiting for a story.</h2>
          <p>Save books from the catalogue and they’ll be waiting here.</p>
          <Link className="button button-dark" to="/">Explore the catalogue <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <>
          <p className="list-intro">
            {books.length} {books.length === 1 ? 'book' : 'books'} saved for later.
          </p>
          <div className="saved-books">
            {books.map((book) => (
              <article className="saved-book" key={book.id}>
                <div className="saved-book-copy">
                  <p className="book-genre">{book.genre?.name || 'Uncategorised'}</p>
                  <h2><Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link></h2>
                  <p>by {book.author}</p>
                </div>
                <button
                  className="text-button remove-book-button"
                  type="button"
                  onClick={() => removeBook(book.id)}
                  aria-label={`Remove ${book.title} from reading list`}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
          <div className="list-actions">
            <Link className="button button-outline" to="/">Keep browsing</Link>
            <Link className="button button-dark" to="/borrow">Continue to borrow request <span aria-hidden="true">→</span></Link>
          </div>
        </>
      )}
    </main>
  );
}
