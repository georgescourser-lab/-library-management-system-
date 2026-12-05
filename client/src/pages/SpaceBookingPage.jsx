import { useEffect, useState } from 'react';
import { getSpaces, postApiData } from '../api.js';
import { getAuthToken } from '../auth.js';

function localDateValue() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spacesError, setSpacesError] = useState('');
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getSpaces({ signal: controller.signal })
      .then((result) => setSpaces(Array.isArray(result) ? result : []))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setSpacesError(requestError.message);
        }
      });

    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (date < localDateValue()) {
      setError('Choose today or a future date.');
      return;
    }
    if (endTime <= startTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await postApiData(
        '/bookings',
        {
          spaceId,
          date,
          startTime,
          endTime,
        },
        { token: getAuthToken() },
      );
      setMessage(
        `Booking confirmed for ${booking.space.name}. Reference: ${booking.id}`,
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="content-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">MAKE ROOM FOR A GOOD IDEA</p>
          <h1>Book a space<span>.</span></h1>
        </div>
      </div>
      <p className="form-intro booking-intro">
        Choose a spot and a time to settle in. We’ll check availability before
        confirming your booking.
      </p>

      <form className="request-card booking-form" onSubmit={handleSubmit}>
        <label htmlFor="booking-space">SPACE</label>
        <select
          id="booking-space"
          value={spaceId}
          onChange={(event) => setSpaceId(event.target.value)}
          required
          disabled={spaces.length === 0}
        >
          <option value="" disabled>Choose a space</option>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>{space.name}</option>
          ))}
        </select>
        {spacesError && <p className="form-error" role="alert">{spacesError}</p>}
        {!spacesError && spaces.length === 0 && (
          <p className="field-hint">Loading available spaces...</p>
        )}

        <label htmlFor="booking-date">DATE</label>
        <input
          id="booking-date"
          type="date"
          min={localDateValue()}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />

        <div className="booking-time-row">
          <div>
            <label htmlFor="booking-start">START TIME</label>
            <input
              id="booking-start"
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="booking-end">END TIME</label>
            <input
              id="booking-end"
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="button button-dark" type="submit" disabled={submitting || spaces.length === 0}>
          {submitting ? 'Checking availability...' : 'Book this space'} <span aria-hidden="true">→</span>
        </button>
      </form>
    </main>
  );
}
