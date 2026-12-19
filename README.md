# CampusHub — ENICarthage

Campus management platform with three spaces: **Étudiant** (clubs, events, requests),
**Enseignant** (room booking, calendar) and **Admin** (validation of everything).

| Part | Path | Stack |
|------|------|-------|
| Backend | `backend/campushub` | Spring Boot 3.2, Java 17, Spring Security + JWT, JPA, PostgreSQL (Neon) |
| Frontend | `frontend` | Angular 21, Tailwind |

## Running locally

```bash
# backend → http://localhost:8081
cd backend/campushub
./mvnw spring-boot:run

# frontend → http://localhost:4200 (proxies /api to :8081 via proxy.conf.json)
cd frontend
npm install
npm start
```

> ⚠️ `spring.jpa.hibernate.ddl-auto=create` — **every backend start drops and recreates
> the whole (shared) Neon database**, then `DataInitializer` reseeds it. Switch to `update`
> once the schema is stable, or point to a local PostgreSQL for development.

Seed accounts are created by `config/DataInitializer.java` (1 admin, 4 teachers,
students, and club leaders with `ETUDIANT + RESPONSABLE_CLUB`).

## Status

### ✅ Working

- **Auth** — `POST /api/v1/auth/login` returns a JWT + user; frontend stores it, the
  interceptor adds `Authorization: Bearer …`, and login redirects by role
  (admin → `/admin`, teacher → `/enseignant`, else `/etudiant`).
- **Role-based API security** — `/admin/**` ADMIN, `/salles/**` ENSEIGNANT,
  `/clubs|events|requests|student/**` ETUDIANT or RESPONSABLE_CLUB.
- **Étudiant space** — dashboard, browse active clubs + apply / withdraw, my applications,
  approved events + register / unregister, my registrations, admin requests
  (submit + list), chatbot widget.
- **Responsable de club** — "Mon club" page (review applications), submit an event for
  validation, "Mes événements" (list / cancel / delete).
- **Enseignant space** — dashboard, room list + availability search, create / edit /
  cancel reservations, my reservations, calendar.
- **Admin space** — dashboard (live stats + pending events), users (list, search,
  delete), event validation, room-reservation validation, clubs (approve / suspend),
  administrative requests (approve / reject with comment). All backed by
  `/api/v1/admin/**`.
- Both projects build: `./mvnw compile` and `ng build` pass. (Status above is from code
  review + builds; it was not click-tested against a running backend, because starting
  the backend wipes the shared database — see the warning above.)

### 🔧 Fixed in this pass

- **Admin space was unreachable** — `/admin` had no route in `app.routes.ts`, so admins
  were bounced back to the login page. Now routed behind `AuthGuard` + `AdminGuard`.
- **Admin pages showed hard-coded mock data** — dashboard, users, events, reservations,
  clubs and requests now call the real admin API (`features/admin/services/admin-api.service.ts`).
- **Password hashes leaked** — `GET /admin/users` serialized the full `User` entity,
  including the BCrypt `password`. It is now `@JsonIgnore`d (plus Spring-Security getters).
- **`GET /admin/reservations` would fail** — lazy Hibernate proxies (`salle`,
  `enseignant`) and the `Salle ↔ Reservation` cycle broke JSON (and Lombok
  `toString`/`hashCode`). Fixed with `@JsonIgnoreProperties` / `@JsonIgnore` / excludes.
- **Expired or malformed JWT → HTTP 500** — the filter now ignores bad tokens and the
  API answers **401**, which is what the frontend interceptor expects to log the user out
  (before, unauthenticated calls returned 403 and the user stayed "logged in").
- `/error` is permitted, so real errors are no longer masked as 403.
- Removed duplicate `WebConfig` CORS mapping that lacked `PATCH` (would block
  `PATCH` calls such as cancelling an event); CORS lives only in `SecurityConfig` now.
- `User.roles` lost its default with `@Builder` → added `@Builder.Default`.
- Teacher reservation service used an absolute `http://localhost:8081` URL; now relative
  so it goes through the dev proxy like the rest of the app.
- Guard spec files referenced non-existent `authGuard` / `adminGuard` functions.
- **Repo hygiene** — removed the stale duplicate backend at the repo root (`src/`,
  `pom.xml`, `mvnw`, `.mvn`; the real one is `backend/campushub`), and untracked log
  files, `backend/out` class files and `.idea`. `.gitignore` updated.

### ❌ Not working / missing

- **Registration** — `RegisterRequest` DTO exists but there is no `/auth/register`
  endpoint and no sign-up page. Accounts only come from the seeder.
- **Forgot password** — the page exists, no backend behind it.
- **Admin: Notifications, Analytics, Profile** — still static mock data (no backend API).
- **Admin: add / edit user, create club** — no backend endpoints, buttons removed.
- **Admin requests show the student name** by cross-referencing the user list;
  `DemandeAdmin` only stores `studentId` (no relation).
- **Role checks in the UI** — only `/admin` has a role guard; a student can open
  `/enseignant` URLs (the API still refuses with 403).
- **Teacher document requests** (`/api/v1/demandes-documents`) and teacher events
  (`/api/v1/evenements`) exist in the backend but have no frontend page.
- **Deleting a user** fails if they own reservations / events (FK constraints, no cascade).
- **Errors** — backend throws `RuntimeException` for "not found" etc. → HTTP 500; there is
  no `@ControllerAdvice` to map them to 404/400.
- **Tests** — no backend tests; frontend `*.spec.ts` are CLI stubs.
- Debug endpoints still exposed: `GET /api/test/hello`, `GET /api/v1/clubs/debug-auth`.
- Production `environment.prod.ts` points to a placeholder URL.

### 🔐 Security to-do

- `application.properties` contains the **database password and JWT secret in clear**
  and they are in git history. Rotate the Neon password + JWT secret and load them
  from environment variables (`${DB_PASSWORD}`, `${JWT_SECRET}`).
