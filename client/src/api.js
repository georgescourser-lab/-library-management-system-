const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

export async function getApiData(
  path,
  { signal, method = 'GET', body, headers } = {},
) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      ...(body === undefined && !headers
        ? {}
        : {
            headers: {
              ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
              ...headers,
            },
          }),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new Error(
      `Could not connect to the library API at ${API_URL}. Check that the backend is running.`,
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The library API returned an unreadable response (${response.status}).`);
  }

  if (!response.ok) {
    const message = Array.isArray(payload.message)
      ? payload.message.join(' ')
      : payload.message;
    throw new Error(message || `The request failed (${response.status}).`);
  }

  return payload;
}

export function postApiData(path, body, { signal, token } = {}) {
  return getApiData(path, {
    method: 'POST',
    body,
    signal,
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
  });
}

export function getBooks({ genreId, search, signal }) {
  const query = new URLSearchParams({ page: '1', limit: '100' });
  if (genreId) query.set('genreId', genreId);
  if (search) query.set('search', search);
  return getApiData(`/books?${query}`, { signal });
}

export function getGenres({ signal } = {}) {
  return getApiData('/genres', { signal });
}

export function getSpaces({ signal } = {}) {
  return getApiData('/bookings/spaces', { signal });
}

export function getBook(id, { signal } = {}) {
  return getApiData(`/books/${encodeURIComponent(id)}`, { signal });
}
