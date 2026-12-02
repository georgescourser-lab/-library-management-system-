import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getGenres } from '../api.js';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getGenres({ signal: controller.signal })
      .then((result) => setGenres(Array.isArray(result) ? result : []))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setGenresError(error.message);
        }
      });

    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="The Reading Room home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">THE READING ROOM</span>
        </Link>
        <a className="header-note" href="#catalogue">
          A library for the curious <span aria-hidden="true">↘</span>
        </a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE</p>
            <h1>
              Find a book.
              <br />
              <span>Find your</span> somewhere.
            </h1>
            <p className="hero-description">
              A good book takes you places. Browse the shelves and see where you
              end up.
            </p>
            <a className="hero-link" href="#catalogue">
              Explore the collection <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="hero-sun" />
            <div className="hero-book hero-book-back" />
            <div className="hero-book hero-book-front">
              <span>THE ART<br />OF GETTING<br />LOST</span>
              <i />
              <small>VOL. Nº 01</small>
            </div>
            <span className="hero-art-caption">A WORLD BETWEEN THE COVERS</span>
            <span className="hero-spark hero-spark-one">✳</span>
            <span className="hero-spark hero-spark-two">✳</span>
          </div>
          <div className="hero-bottom">
            <span>INDEPENDENTLY CURATED · ALWAYS OPEN</span>
            <span>EST. MMXXIV</span>
          </div>
        </section>

        <section className="catalogue-section" id="catalogue">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A FEW GOOD STORIES</p>
              <h2>On the shelves<span>.</span></h2>
            </div>
            <p className="section-aside">
              Take your time.
              <br />
              The right one will find you.
            </p>
          </div>

          <div className="catalogue-toolbar">
            <SearchBar onSearch={handleSearch} />
            <div className="filter-control">
              <label htmlFor="genre-filter">GENRE</label>
              <select
                id="genre-filter"
                value={genreId}
                onChange={(event) => setGenreId(event.target.value)}
              >
                <option value="">All genres</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>{genre.name}</option>
                ))}
              </select>
            </div>
            <div className="filter-control sort-control">
              <label htmlFor="sort-books">SORT BY</label>
              <select
                id="sort-books"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="title">Title</option>
                <option value="author">Author</option>
              </select>
            </div>
          </div>

          {genresError && (
            <p className="inline-notice" role="status">
              Genre options are unavailable. You can still browse all books.
            </p>
          )}

          <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
        </section>
      </main>

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-name">THE READING ROOM</span>
        </Link>
        <span>MAKE YOURSELF AT HOME.</span>
        <a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          BACK TO TOP ↑
        </a>
      </footer>
    </div>
  );
}
