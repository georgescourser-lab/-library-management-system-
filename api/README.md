# Library API

NestJS API for book and genre catalog management, borrowing requests, space bookings, JWT authentication, and librarian-only administration. SQLite is used through Prisma so the project can run locally without a separate database server.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, set `JWT_SECRET` to a private random value of at least 32 characters, and set `JWT_EXPIRES_IN` to the token lifetime in seconds.
3. Generate Prisma Client and apply database migrations with `npm run db:migrate`.
4. Start the API with `npm run start:dev`.

The API listens on port 3000 by default. Import `docs/postman_collection.json` into Postman to try the endpoints.

## Endpoints

- `POST /auth/register`, `POST /auth/login`
- `GET /users/profile` (Bearer token)
- `GET /genres`, `GET /genres/:id`, `POST /genres`, `PATCH /genres/:id`, `DELETE /genres/:id`
- `GET /books?genreId=&search=&page=&limit=`, `GET /books/:id`
- `POST /books`, `PATCH /books/:id`, `DELETE /books/:id` (Librarian Bearer token)
- `POST /borrow-requests` (Bearer token; body: `{ "bookIds": ["..."] }`)
- `GET /borrow-requests`, `PATCH /borrow-requests/:id` (Librarian Bearer token)
- `GET /bookings/spaces`, `POST /bookings` (Bearer token; date and times are interpreted in the server's local timezone)
- `GET /bookings` (Librarian Bearer token)

The initial migration creates three bookable spaces. Borrow requests default to a 14-day loan period and returned items incur a fine of 1 unit per overdue day. Configure `BORROW_PERIOD_DAYS` and `FINE_RATE_PER_DAY` in `.env` to change those defaults. Fines count each started overdue day.

Registration always creates a `PATRON`; it does not accept a role. To grant librarian access, update that user's `role` to `LIBRARIAN` in the database through a trusted administrative process. Public signup must not be able to grant elevated privileges.

## Testing

- `npm test` runs unit and end-to-end tests.
- `npm run test:e2e` runs the HTTP-level authorization and booking tests. The suite applies migrations to a separate disposable SQLite database, starts the real Nest application, and removes the database when complete.

The end-to-end suite verifies that patrons cannot access librarian routes, registration cannot assign a privileged role, and overlapping bookings return HTTP 409 while adjacent time slots remain bookable.

## Production deployment

The repository includes a Render Blueprint at the root and a Vercel rewrite config in `client/vercel.json`.

### Render API

1. Create a Render Blueprint from this repository and deploy the `library-api` web service. The Blueprint uses a paid single-instance service with a persistent disk: SQLite data must not be stored on a Render free instance or ephemeral filesystem.
2. The service builds with `npm ci`, `npm run prisma:generate`, and `npm run build`. Its start command runs `npm run db:deploy` before `npm run start:prod`; migrations therefore run at startup against the mounted persistent disk.
3. After the Vercel project is deployed, set Render's `CORS_ORIGIN` to the exact client origin. Multiple comma-separated origins can be used for production and preview domains.
4. Keep the service at one instance while using its SQLite disk. For horizontal scaling, migrate to a shared database such as PostgreSQL and update the Prisma provider/migrations first.

### Vercel client

1. Import the repository as a Vercel project and set the project Root Directory to `client`.
2. Use the Vite framework preset, `npm run build`, and `dist` as the output directory.
3. Set `VITE_API_URL` to the deployed Render API origin for Production and Preview environments. This value is embedded in the client at build time; it is not a secret.
4. Copy the deployed Vercel origin into the Render `CORS_ORIGIN` setting and redeploy the API.

For local development, set `CORS_ORIGIN` in `api/.env` to the browser origin (the example uses `http://localhost:5173`). Never put JWT secrets or database credentials in the client environment.

Validation rejects unknown fields. Book list pagination defaults to page 1 and 10 items per page, with a maximum page size of 100. Search matches book titles and authors.
