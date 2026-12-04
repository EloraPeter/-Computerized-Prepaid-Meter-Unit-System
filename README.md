# SmartMeter | Computerized Prepaid Meter Unit System

SmartMeter is a learning project for prepaid electricity account management. It includes a responsive browser interface and an Express API backed by PostgreSQL. The current API supports account signup/login, balance lookup, recharge recording, transaction history, and profile routes.

> **Prototype status:** payment choices in the interface are not connected to a payment processor, and the project does not communicate with physical meter hardware or a utility vending service. Do not use it to collect real payments or issue real meter tokens.

## Features

- Sign up and sign in with a JWT-backed API.
- Review an account's kWh balance and transaction history.
- Submit a recharge request and edit profile details.
- Responsive pages for desktop and mobile, with clearer primary actions and keyboard focus states.
- PostgreSQL connection settings supplied through environment variables.

## Technology

- Node.js and Express
- PostgreSQL (`pg`)
- Plain HTML, CSS, and browser JavaScript
- bcryptjs and jsonwebtoken

## Requirements

- Node.js 18 or later
- PostgreSQL 13 or later

## Local setup

1. Clone this repository and install packages:

   ```sh
   npm install
   ```

2. Create a PostgreSQL database named `cpmus`, then apply the schema in [`config/db design.sql`](config/db%20design.sql).

3. Set the environment variables before starting the server:

   ```sh
   # PowerShell
   $env:DB_USER = 'postgres'
   $env:DB_PASSWORD = 'your-local-postgres-password'
   $env:DB_HOST = 'localhost'
   $env:DB_NAME = 'cpmus'
   $env:DB_PORT = '5432'
   $env:JWT_SECRET = 'replace-with-a-long-random-value'
   ```

   Optional: set `DB_SSL=true` for a PostgreSQL service that requires verified TLS. Never commit real credentials or JWT secrets.

4. Start the API:

   ```sh
   npm start
   ```

5. Serve `frontend/` through a local static web server and open `pages/index.html`. The frontend defaults to `http://localhost:5000`; set `window.SMARTMETER_API_BASE` before `assets/js/main.js` when the API is hosted elsewhere. Opening the HTML with `file://` may cause browser CORS restrictions.

## GitHub Pages preview

GitHub Pages publishes the static frontend from `main/docs`. The checked-in `docs/` site mirrors the browser pages and shared assets; its `index.html` opens the main SmartMeter page. This is a UI preview only: GitHub Pages cannot run the Express/PostgreSQL API, so account, balance, transaction, and recharge actions display a notice instead of calling a visitor's local computer. No real payments or meter vending are available. To connect a separately hosted API, define `window.SMARTMETER_API_BASE` before loading `assets/js/main.js` and configure that API to allow the Pages origin through CORS.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Sign in and receive a token |
| GET | `/dashboard/balance` | Read the signed-in account balance |
| POST | `/recharge` | Submit a recharge request |
| GET | `/transactions/history` | List account transactions |
| GET/PUT | `/profile` | Read or update profile details |

Protected routes expect an `Authorization: Bearer <token>` header. Confirm route-level behavior in the route files before building an external client.

## Project layout

```text
config/       PostgreSQL connection and schema
frontend/     Static pages, styles, images, and browser interactions
middleware/   Authentication middleware
routes/       Express API endpoints
app.js        Express application
server.js     HTTP server entry point
```

## Security and production work

- Configure `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET` outside source control. Rotate any credential that was previously committed.
- Use HTTPS, restrictive CORS origins, request validation, rate limits, and secure session/token handling before public deployment.
- Connect a real payment processor and utility vending integration with server-side verification and idempotency before accepting money or crediting energy.
- Add automated API tests, migration management, audit logs, monitoring, and deployment-specific secret management before treating this as a production service.

## License

No license is currently specified. Ask the repository owner before reusing or redistributing this project.
