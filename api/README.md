# Library API

NestJS API for book and genre catalog management with JWT authentication and librarian-only book writes. SQLite is used through Prisma so the project can run locally without a separate database server.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, set `JWT_SECRET` to a private random value of at least 32 characters, and set `JWT_EXPIRES_IN` to the token lifetime in seconds.
3. Generate Prisma Client and create the local database with `npm run db:migrate -- --name init`.
4. Start the API with `npm run start:dev`.

The API listens on port 3000 by default. Import `docs/postman_collection.json` into Postman to try the endpoints.

## Endpoints

- `POST /auth/register`, `POST /auth/login`
- `GET /users/profile` (Bearer token)
- `GET /genres`, `GET /genres/:id`, `POST /genres`, `PATCH /genres/:id`, `DELETE /genres/:id`
- `GET /books?genreId=&search=&page=&limit=`, `GET /books/:id`
- `POST /books`, `PATCH /books/:id`, `DELETE /books/:id` (Librarian Bearer token)

Registration always creates a `PATRON`; it does not accept a role. To grant librarian access, update that user's `role` to `LIBRARIAN` in the database through a trusted administrative process. Public signup must not be able to grant elevated privileges.

Validation rejects unknown fields. Book list pagination defaults to page 1 and 10 items per page, with a maximum page size of 100. Search matches book titles and authors.
