# Safari Global – International Recruitment Management System

React 18 + Vite 5 + Tailwind 3 + Lucide + Recharts. The SPA talks to a Laravel
12 API at `C:\xampp\htdocs\recruitment-system-api`.

## ⚠ Current support status

| Mode | Status |
|---|---|
| Demo mode (`VITE_USE_API=false`) | **Supported and verified.** This is the default. |
| API mode (`VITE_USE_API=true`) | **Incomplete — do not enable.** See below. |

### API mode status

Phase 4 run 1 built the backend API, the `/api/bootstrap` endpoint, the
API-backed store adapter, and the first migrated modules. The backend is
complete and tested (see the API README), but **API mode in the browser is not
working yet** and must not be enabled.

Failing symptom: with `VITE_USE_API=true`, the production bundle loads, the
API's `/api/me` request returns 401 as expected, and then the React tree
unmounts to an empty `#root`. No uncaught exception is reported by the page.
The same code renders correctly with `VITE_USE_API=false`.

Root cause is not yet confirmed; the provider chain (`AuthProvider` →
`DbProvider`) is the failing layer (a minimal child inside both providers also
fails to render, while a minimal child inside either provider alone renders).

## Demo mode (default)

```dotenv
VITE_USE_API=false
VITE_API_URL=http://localhost:8000
```

- Data is seeded locally and persisted to `localStorage["irms.v1"]`.
- No login screen; the header shows the demo user “Amina Njoroge”.
- Profile menu → “Reset demo data” restores the seed after a confirmation.
- Unknown deep links fall back to the Dashboard, as before.

## Running

```powershell
cd C:\xampp\htdocs\recruitment-system-main
npm install
npm run dev
```

Open `http://localhost:5173/recruitment-system/`.

To start the API (used by future API-mode work):

```powershell
cd C:\xampp\htdocs\recruitment-system-api
php artisan serve --host=localhost --port=8000
```

## Switching modes

`.env.local` is ignored by git:

```dotenv
VITE_USE_API=false
VITE_API_URL=http://localhost:8000
```

Set `VITE_USE_API=false` while API mode is incomplete. After changing the file,
Vite restarts automatically.

## Module status (API mode, when it is completed)

| Module | Expected API mode behaviour |
|---|---|
| Settings: Users | API-backed (user management) |
| Settings: Roles & Permissions, reference lists | API-backed |
| Foreign Employers | API-backed |
| Brokers & Referrals | API-backed |
| Jobs, Candidates, Applications, Deployments, Documents, Finance, Expenses, Dashboard, Reports | Read-only from bootstrap until migrated |

## Vacancy logic

Remaining = Total − allocated (Employer Approved, Processing, Ready for
Deployment, Deployed). “Matched/Applied/Shortlisted/Interview” never count as
allocated. Demo mode applies this in the browser; the API applies it server-side
through `ApplicationStageService`.

## Build

```powershell
npm run build
```
