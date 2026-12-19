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

