import { Link, Route, Routes } from 'react-router-dom';
import BorrowRequestPage from './pages/BorrowRequestPage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';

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
    <ReadingListProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route
          path="/borrow"
          element={
            <ProtectedRoute>
              <BorrowRequestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/space-booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ReadingListProvider>
  );
}
