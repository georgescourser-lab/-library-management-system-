import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { postApiData } from '../api.js';
import { saveAuthToken } from '../auth.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await postApiData('/auth/login', {
        email: email.trim(),
        password,
      });
      if (!result.accessToken) {
        throw new Error('The API did not return an access token.');
      }
      saveAuthToken(result.accessToken);
      navigate(location.state?.from?.pathname || '/reading-list', {
        replace: true,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <div className="form-card">
        <p className="eyebrow"><span className="eyebrow-dot" /> WELCOME BACK</p>
        <h1>Come on in<span>.</span></h1>
        <p className="form-intro">Sign in to continue to your reading list and reservations.</p>
        {location.state?.registered && (
          <p className="form-success" role="status">
            Your account is ready. Sign in with your new details.
          </p>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button className="button button-dark form-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'} <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="form-switch">
          New to the Reading Room? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
