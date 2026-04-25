# Session-ID-API
A simple Express.js authentication API with PostgreSQL session management.

## Features

- User registration with bcrypt password hashing
- Login with JWT token generation
- Session creation and management in PostgreSQL
- Auto-invalidates old sessions on login
- Session validation and refresh
- Logout support

## Requirements

- Node.js 18+
- PostgreSQL

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure PostgreSQL connection in `db.js`.
   - Default config:
     - user: `postgres`
     - host: `localhost`
     - database: `Session_db`
     - password: `1234`
     - port: `5432`

3. Create the required tables in PostgreSQL.

Example schema:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  token TEXT UNIQUE NOT NULL,
  device_info TEXT,
  ip_address TEXT,
  browser_agent TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

4. Start the server:

```bash
node server.js
```

## API Endpoints

Base URL: `http://localhost:5000`

### Register

- `POST /auth/register`
- Body: `{ "username": "user", "password": "pass" }`

### Login

- `POST /auth/login`
- Body: `{ "username": "user", "password": "pass" }`
- Returns a session object with JWT token and session metadata

### Validate Session

- `POST /auth/validate-session`
- Body: `{ "token": "<token>" }`
- Validates session and refreshes it if expired

### Logout

- `POST /auth/logout`
- Body: `{ "token": "<token>" }`
- Deactivates the session

## Notes

- `SECRET` is currently hardcoded in `routes/authRoutes.js`; use environment variables for production.
- Session tokens currently expire after 2 minutes.
- `body-parser` is used for JSON payload parsing.

## Testing

No tests are included yet. Use tools like Postman or curl to exercise the API.

