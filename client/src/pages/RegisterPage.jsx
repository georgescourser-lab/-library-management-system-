import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postApiData } from '../api.js';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await postApiData('/auth/register', {
        email: email.trim(),
        password,
      });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <div className="form-card">
        <p className="eyebrow"><span className="eyebrow-dot" /> YOUR LIBRARY, YOUR WAY</p>
        <h1>Make yourself<br />at home<span>.</span></h1>
        <p className="form-intro">Create an account to keep your reading list close.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p className="field-hint">Use at least 8 characters.</p>
          <button className="button button-dark form-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'} <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="form-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
