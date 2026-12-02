import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AUTH_CHANGE_EVENT, clearAuthToken, getAuthToken } from '../auth.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    const syncAuthState = () => setIsAuthenticated(Boolean(getAuthToken()));
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState);
    window.addEventListener('storage', syncAuthState);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState);
      window.removeEventListener('storage', syncAuthState);
    };
  }, []);

  return (
    <div className="site-shell">
      <header className="site-header nav-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">THE READING ROOM</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/">Catalogue</NavLink>
          <NavLink to="/reading-list" className="reading-list-nav">
            Reading list <span className="reading-count">{books.length}</span>
          </NavLink>
          <NavLink to="/space-booking">Book a space</NavLink>
          {isAuthenticated ? (
            <button
              className="nav-auth-button"
              type="button"
              onClick={clearAuthToken}
            >
              Log out
            </button>
          ) : (
            <Link className="nav-login" to="/login">Log in</Link>
          )}
        </nav>
      </header>
    </div>
  );
}
