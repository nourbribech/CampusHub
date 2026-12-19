# CampusHub — ENICarthage

Campus management platform with three spaces: **Étudiant** (clubs, events, requests),
**Enseignant** (room booking, calendar, events, administrative requests) and **Admin**
(users, validation of everything, notifications, analytics).

| Part | Path | Stack |
|------|------|-------|
| Backend | `backend/campushub` | Spring Boot 3.2, Java 17, Spring Security + JWT, JPA, PostgreSQL (Neon) / H2 for dev & tests |
| Frontend | `frontend` | Angular 21, Tailwind |

## Running locally

### Option A — in-memory database (safe, recommended for development)

```bash
# backend → http://localhost:8081, fresh seeded H2 database on every start
cd backend/campushub
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2

# frontend → http://localhost:4200 (proxies /api to :8081 via proxy.conf.json)
cd frontend
npm install
npm start
```

The `h2` profile (`application-h2.properties`) needs no database and no secrets, and
touches nothing shared.

### Option B — PostgreSQL / Neon

`src/main/resources/application.properties` is git-ignored. Copy
`application.properties.example` to it and fill in the values (or export `DB_URL`,
`DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`), then run `./mvnw spring-boot:run`.

> ⚠️ The current local `application.properties` uses `spring.jpa.hibernate.ddl-auto=create`:
> **every backend start drops and recreates the whole shared Neon database.** Switch it to
> `update`. `DataInitializer` only seeds when the users table is empty, so you don't need
> to reseed.

### Email (password reset)

Password-reset links are emailed through SMTP (`shared/service/MailService.java`). Set these
in `application.properties` or as environment variables (see `application.properties.example`):

| Property | Env variable | Example |
|----------|--------------|---------|
| `spring.mail.host` | `MAIL_HOST` | `smtp.gmail.com` or `sandbox.smtp.mailtrap.io` |
| `spring.mail.port` | `MAIL_PORT` | `587` |
| `spring.mail.username` / `password` | `MAIL_USERNAME` / `MAIL_PASSWORD` | Gmail address + an **App Password** |
| `app.mail.from` | `MAIL_FROM` | `CampusHub <you@gmail.com>` |

Without `spring.mail.host` (e.g. the `h2` profile) nothing is sent: the email, including the
link, is written to the backend log, so the flow still works locally. Emails are sent in the
background and SMTP errors are only logged, so `/auth/forgot-password` always answers the
same way whether or not the account exists.

### Demo accounts (seeded by `config/DataInitializer.java`)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@enicarthage.tn` | `admin123` |
| Enseignant | `jean.dupont@`, `sarra.bensalah@`, `sophie.martin@`, `karim.gharbi@enicarthage.tn` | `enseignant123` |
| Étudiant (some are club leaders) | `ahmed.benali@`, `nour.trabelsi@`, `omar.jaziri@`, `yassine.msaada@`, `rim.ferchichi@`, `mehdi.karoui@`, `salma.belhaj@`, `rami.ayari@enicarthage.tn` | `etudiant123` |
| Étudiant + 2nd role | `lina.sfar@enicarthage.tn` | `multi123` |

New students can also sign up at `/auth/register`.

### Tests

```bash
cd backend/campushub && ./mvnw test        # 16 tests, H2, security + main flows
cd frontend && npx ng test --watch=false   # 49 tests (42 files)
```

## Status

### ✅ Working (automated tests, plus a manual run-through on the H2 backend)

- **Auth** — login (JWT), **registration** (always gets the `ETUDIANT` role; 409 if the
  email exists), **forgot / reset password** (emailed link, 1-hour single-use token),
  logout, redirect by role.
  An expired or invalid token returns 401 and logs the user out.
- **Role-based security, API and UI** — every `/api/v1/**` route is restricted by role
  (`SecurityConfig`). The UI has `AdminGuard` and a `RoleGuard` for `/enseignant` and
  `/etudiant`; a user with the wrong role is sent back to their own home page.
- **Ownership** — teachers only see, edit and cancel their own reservations, events and
  requests. Student endpoints act on the logged-in student (before, anyone could read any
  student's data by changing the id in the URL).
- **Errors** — `GlobalExceptionHandler` returns JSON `{status, error, message}` with
  400 / 401 / 403 / 404 / 409 instead of 500 everywhere.
- **Étudiant space** — dashboard, clubs (apply / withdraw), my applications, events
  (register / unregister), my registrations, admin requests, chatbot, profile page.
- **Responsable de club** — "Mon club" (review applications), submit / cancel / delete events.
- **Enseignant space**:
  - Dashboard showing the logged-in teacher.
  - Room booking with an overlap check; back-to-back bookings are allowed.
  - My reservations, editable while still pending.
  - Calendar.
  - **Events** — a teacher proposes one, it stays pending, and only the admin can approve it.
  - **Administrative requests** — work certificate, payslip, leave, teaching material.
  - Profile and chatbot.
- **Admin space**:
  - Dashboard.
  - Users: **add, edit, delete**. Deleting also cleans up the user's reservations,
    requests, applications and registrations.
  - Validation of events, reservations, clubs and requests.
  - **Create club** — its head gets the `RESPONSABLE_CLUB` role.
  - **Notifications** — send to everyone, students, teachers or club leaders; they show in
    each user's header bell.
  - **Analytics** with live figures, and **profile**.
- **Profile for everyone** — `GET/PUT /api/v1/profile`, change password.

### 🔧 Fixed in the latest pass

- The frontend was **zoneless by accident**. Angular 21 is zoneless by default even with
  zone.js loaded, so pages that set HTTP results without calling `detectChanges()` never
  refreshed (the admin dashboard stayed on "—"). `provideZoneChangeDetection` is now enabled.
- **Endless reload loop on the login page:**
  - The teacher chatbot was created for everyone and called `/api/v1/salles` without a token.
  - That 401 made the interceptor log out, which reloaded the page, which started over.
  - Now the chatbot only shows for logged-in students and teachers and loads rooms lazily.
    The interceptor only logs out when a token was actually sent.
- Teacher endpoints (`/reservations/me`, creating reservations and document requests) used
  "the first teacher in the database" instead of the logged-in user.
- Editing a reservation could skip the room-conflict check.
- A teacher could approve their own event, and any teacher could delete any event.
- Debug endpoints removed (`/api/test/hello`, `/api/v1/clubs/debug-auth`).
- `MarkdownToHtmlPipe` marked chatbot text as trusted HTML without escaping it (XSS). It
  is now escaped first.
- All `environment*.ts` use the relative `/api/v1` (the prod file had a placeholder URL).
- Earlier pass:
  - The admin area had no route, and its pages showed mock data.
  - The API returned password hashes.
  - Lazy Hibernate proxies crashed JSON serialization.
  - A bad JWT returned 500.
  - A stale duplicate backend at the repo root was removed, and logs and build output were untracked.

### Teammates' branches

All branches were checked against `sync-all`:

| Branch | Result |
|--------|--------|
| `main`, `emna-feature`, `feature-enseignant`, `student` | already fully contained in `sync-all` |
| `yassmin-backend` | **Merged** (`c69290e`). It used the old root `src/` layout, so its profile API (`ProfileController`) and teacher request types were ported into `backend/campushub`. |
| `yassmin-frontend` | Only older versions of files already in `sync-all`; nothing new. |
| `master` | 2 commits of an early, separate `com.enicar` auth prototype. Superseded, **not merged**. |

### ❌ Still missing / limitations

- Teacher **document requests** (`/api/v1/demandes-documents`) can be submitted and
  approved through the API. The admin UI, however, only lists *admin requests*
  (`DemandeAdmin`), not `DemandeDocument`s.
- Notifications are stored and targeted by role, but "read" state is kept per browser
  (localStorage), not on the server.
- `DemandeAdmin` stores only `studentId` (no JPA relation); the admin page looks up names
  in the user list.
- Production deployment is not set up. The frontend expects to be served with `/api`
  proxied to the backend.

### 🔐 Security to-do (important)

- `application.properties` **is in `.gitignore`** (`backend/campushub/.gitignore`) and is no
  longer tracked.
- **But it was committed earlier.** Those commits are still in the history of `main`,
  `emna-feature`, `student` and `yassmin-backend` on GitHub, and the Neon database
  password and JWT secret in that history are still the ones in use.
- **Rotate the Neon password and the JWT secret now.** Keep them out of git by using
  `application.properties.example` and environment variables.
- Rewriting history (`git filter-repo`) is optional once they are rotated.
