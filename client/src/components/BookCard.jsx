import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = ['cover-olive', 'cover-rust', 'cover-blue', 'cover-plum'];

function coverStyleFor(id = '') {
  const index = [...id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return coverStyles[index % coverStyles.length];
}

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const isSaved = books.some((savedBook) => savedBook.id === book.id);

  return (
    <article className="book-card">
      <Link
        className={`book-cover ${coverStyleFor(book.id)}`}
        to={`/books/${encodeURIComponent(book.id)}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <span className="cover-topline">THE READING ROOM</span>
        <span className="cover-rule" />
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
        <span className="cover-mark" aria-hidden="true">
          ✳
        </span>
      </Link>
      <div className="book-card-copy">
        <div className="book-card-heading">
          <div>
            <p className="book-genre">{book.genre?.name || 'Uncategorised'}</p>
            <h2>
              <Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link>
            </h2>
            <p className="book-author">by {book.author}</p>
          </div>
          <Link
            className="card-arrow"
            to={`/books/${encodeURIComponent(book.id)}`}
            aria-label={`Details for ${book.title}`}
          >
            ↗
          </Link>
        </div>
        <div className="book-card-footer">
          <span>ISBN {book.isbn}</span>
          <span>{book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}</span>
        </div>
        <button
          className={`save-book-button${isSaved ? ' is-saved' : ''}`}
          type="button"
          onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
          aria-pressed={isSaved}
        >
          {isSaved ? '♥ Saved to your list' : '＋ Add to reading list'}
        </button>
      </div>
    </article>
  );
}
