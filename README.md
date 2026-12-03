# Safari Global – International Recruitment Management System

React 18 + Vite 5 + Tailwind 3 + Lucide + Recharts. The SPA talks to a Laravel
12 API at `C:\xampp\htdocs\recruitment-system-api`.

## Modes

| Mode | Status |
|---|---|
| Demo mode (`VITE_USE_API=false`) | **Supported and verified.** This is the default. |
| API mode (`VITE_USE_API=true`) | **Complete and working** against the Laravel API. |

## API mode

API mode is finished: every module reads its data from `GET /api/bootstrap` and
writes through the REST API. Nothing is read-only any more — employers, brokers,
jobs, candidates, applications, matching, deployments, documents, finance,
expenses, commissions, reports, users and settings all round-trip to the server.

The server owns the rules, so the browser never mirrors them:

- a new application always starts at Matched; allocation is a stage move;
- a stage move is refused with 409 when the vacancy or single-allocation rule
  would break, and the dialog/control shows the server's reason;
- deployment status, travel dates and readiness are validated server-side;
- candidate fees are sent only to roles holding `finance.view`, and the agreed
  fee is written only by a role holding `finance.edit`;
- payments and expenses are voided, never deleted;
- notifications, the activity feed and search are filtered per role.

### Switching to API mode

`.env.local` is ignored by git and already exists in a checkout:

```dotenv
VITE_USE_API=true
VITE_API_URL=http://localhost:8000
```

**Restart Vite after editing the file.** Vite only reads `VITE_*` variables when
it starts, so a running dev server keeps the old mode until it is stopped and
started again (`Ctrl+C`, then `npm run dev`).

Set `VITE_USE_API=false` to go back to demo mode, then restart Vite the same way.

### Start the backend first

```powershell
cd C:\xampp\htdocs\recruitment-system-api
composer install
copy .env.example .env
```

`.env.example` holds production placeholders. For local work set
`APP_ENV=local` and `APP_DEBUG=true` in your own `.env`, plus `ADMIN_EMAIL` and
`ADMIN_PASSWORD` for the first administrator. Then:

```powershell
php artisan key:generate
php artisan migrate
php artisan db:seed --class=AccessSeeder
php artisan serve --host=localhost --port=8000
```

Start **MySQL** in the XAMPP Control Panel before `migrate`. Check the API with
`GET http://localhost:8000/api/health`.

### The cookie rule: use `localhost`, never `127.0.0.1`

Authentication is a Sanctum session cookie. Open the SPA at
`http://localhost:5173/recruitment-system/` and let it call
`http://localhost:8000`. Those two are the same site for a cookie; `127.0.0.1`
is a different site even though it resolves to the same machine, so mixing the
two silently loses the session and every request comes back 401. If a login
appears to succeed and then immediately fails, check the host in the address bar
first.

### Signing in

- API mode opens a login screen. Sign in with the administrator credentials from
  `ADMIN_EMAIL` / `ADMIN_PASSWORD`; the password is used only when that account is
  first created.
- `must_change_password` is set on a new or reset account, so the first sign-in
  goes straight to a password change and no other screen opens until it is done.
  Passwords need at least 10 characters with upper and lower case, a number and a
  symbol.
- An administrator creates users and resets passwords under **Settings → Users**;
  the one-time password is shown once and must be changed at the next sign-in.
- Sessions are idle-timed out with a warning dialog that offers to stay signed in
  or log out.

## Demo mode (default)

```dotenv
VITE_USE_API=false
VITE_API_URL=http://localhost:8000
```

- Data is seeded locally and persisted to `localStorage["irms.v1"]`.
- No login screen; the header shows the demo user “Amina Njoroge”.
- Every module opens for everyone and permissions are stored but not enforced.
- Fee figures are always visible, whatever the role matrix says.
- Profile menu → “Reset demo data” restores the seed after a confirmation.
- Unknown deep links fall back to the Dashboard, as before.

## Running

```powershell
cd C:\xampp\htdocs\recruitment-system-main
npm install
npm run dev
```

Open `http://localhost:5173/recruitment-system/`.

To start the API that API mode talks to:

```powershell
cd C:\xampp\htdocs\recruitment-system-api
php artisan serve --host=localhost --port=8000
```

## Vacancy logic

Remaining = Total − allocated (Employer Approved, Processing, Ready for
Deployment, Deployed). “Matched/Applied/Shortlisted/Interview” never count as
allocated. Demo mode applies this in the browser; the API applies it server-side
through `ApplicationStageService`.

## Build

```powershell
npm run build
```
