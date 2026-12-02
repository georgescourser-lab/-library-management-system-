import { useState } from 'react';

const BOOKINGS_KEY = 'spaceBookingRequests';
const SPACES = [
  { value: 'quiet-room', label: 'Quiet reading room' },
  { value: 'study-table', label: 'Window study table' },
  { value: 'group-room', label: 'Group study room' },
];

function localDateValue() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function saveBooking(booking) {
  const existing = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
  if (!Array.isArray(existing)) {
    throw new Error('Saved space requests are invalid. Please clear the local request data and try again.');
  }
  existing.push({ ...booking, requestedAt: new Date().toISOString() });
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(existing));
}

export default function SpaceBookingPage() {
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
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

    const selectedSpace = SPACES.find((option) => option.value === space);
    try {
      saveBooking({
        space,
        spaceName: selectedSpace?.label,
        date,
        startTime,
        endTime,
      });
      setMessage(
        'Your request is saved on this device only. The backend does not currently have a space-booking endpoint, so no room has been reserved.',
      );
    } catch (requestError) {
      setError(requestError.message);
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
        Choose a spot and a time to settle in. Your request will be saved here
        while room booking is not connected to the library API.
      </p>

      <form className="request-card booking-form" onSubmit={handleSubmit}>
        <label htmlFor="booking-space">SPACE</label>
        <select
          id="booking-space"
          value={space}
          onChange={(event) => setSpace(event.target.value)}
          required
        >
          <option value="" disabled>Choose a space</option>
          {SPACES.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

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
        <button className="button button-dark" type="submit">
          Save booking request <span aria-hidden="true">→</span>
        </button>
      </form>
    </main>
  );
}
