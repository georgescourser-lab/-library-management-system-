import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">404 · Shelf not found</span>
      <h1>This page wandered off.</h1>
      <Link className="text-link" to="/">
        Return to the catalogue <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
