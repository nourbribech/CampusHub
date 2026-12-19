<div align="center">

# 🎓 CampusHub — ENICarthage

**One platform for campus life at the École Nationale d'Ingénieurs de Carthage.**
Students join clubs and events, teachers book rooms and handle their paperwork, and the
administration validates everything from a single dashboard.

![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![Tests](https://img.shields.io/badge/tests-65_passing-brightgreen)

<img src="docs/screenshots/login.jpg" alt="CampusHub login page" width="780">

</div>

---

## ✨ Highlights

- **Three role-based spaces**: Étudiant, Enseignant and Admin, each with its own pages,
  navigation and permissions. The club-leader role (Responsable de club) adds club
  management on top of the student space.
- **Full validation workflow**: events, room reservations, club applications and
  administrative requests all go through approval, with live status for the requester.
- **Smart room booking**: 44 rooms across two buildings, a step-by-step booking flow,
  automatic conflict detection and a calendar with `.ics` export.
- **Built-in assistant**: a chatbot that adapts to the user's role and can walk a teacher
  through booking a room in the conversation.
- **Targeted notifications**: the admin writes once and reaches all users, students,
  teachers or club leaders; each user sees them in their header bell.
- **Secure by design**: stateless JWT auth, role checks on every API route *and* in the
  UI, ownership checks on every personal resource, hashed passwords, and email-based
  password reset.
- **Tested**: 16 backend integration tests (security + main flows) and 49 frontend tests.

---

## 🧑‍🎓 Student space

| Dashboard | Clubs |
|:---:|:---:|
| <img src="docs/screenshots/etudiant-dashboard.jpg" alt="Student dashboard" width="420"> | <img src="docs/screenshots/etudiant-clubs.jpg" alt="Student clubs page" width="420"> |

- **Dashboard** with active clubs, upcoming events and request counters.
- **Clubs**: browse active clubs, apply with a motivation message, follow or withdraw an application.
- **Events**: browse approved events, register or unregister, live seat count.
- **Administrative requests**: certificates and other documents, with status tracking.
- **Club leaders** also get:
  - **Mon club**: review applications (accept or reject).
  - **Propose an event** for admin validation.
  - **Manage their events**: cancel or delete.
- **Self-registration** for new students, a **profile** page and the **assistant**.

## 👩‍🏫 Teacher space

| Dashboard | Room booking |
|:---:|:---:|
| <img src="docs/screenshots/enseignant-dashboard.jpg" alt="Teacher dashboard" width="420"> | <img src="docs/screenshots/enseignant-reservation.jpg" alt="Room booking" width="420"> |

| Smart calendar | Assistant |
|:---:|:---:|
| <img src="docs/screenshots/enseignant-calendrier.jpg" alt="Smart calendar" width="420"> | <img src="docs/screenshots/chatbot.jpg" alt="Chatbot assistant" width="420"> |

- **Dashboard** with the next reservation, active bookings and approval statistics.
- **Room booking** in 3 steps (room → date & time → details):
  - filter by building and floor, see each room's equipment and capacity;
  - overlapping bookings are refused, back-to-back ones are allowed.
- **My reservations**: filter, edit while pending, cancel.
- **Smart calendar** (FullCalendar):
  - month, week, day and list views;
  - filters by building and status, conflict detection, free-room counter;
  - **`.ics` export** to Google Calendar or Outlook.
- **Events**: propose a campus event (it goes to the admin for approval) and track your own.
- **Administrative requests**: work certificate, payslip, leave request, teaching material.
- **Notifications**, **profile** and the **assistant**.

## 🛡️ Admin space

| Dashboard | User management |
|:---:|:---:|
| <img src="docs/screenshots/admin-dashboard.jpg" alt="Admin dashboard" width="420"> | <img src="docs/screenshots/admin-users.jpg" alt="Admin users page" width="420"> |

<div align="center">
<img src="docs/screenshots/admin-analytics.jpg" alt="Admin analytics" width="560">
</div>

- **Dashboard** with live counters and one-click approval of pending events.
- **Users**:
  - search, add and edit, with multiple roles per user;
  - delete safely: the user's reservations, requests, applications and registrations are cleaned up first.
- **Validation**:
  - events;
  - room reservations;
  - clubs: approve, suspend, or create one and appoint its head;
  - administrative requests, with an optional comment.
- **Notifications**: compose and target an audience, with a history and recipient count.
- **Analytics**: users, events, registrations, fill rate, events per month, users per role,
  and a recent-activity feed.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser
        A[Angular 21 SPA<br/>Tailwind · lazy-loaded modules<br/>guards · JWT interceptor]
    end
    subgraph "Spring Boot 3.2 API  :8081"
        F[JWT filter] --> S[Security rules<br/>per role & owner]
        S --> C[REST controllers<br/>/api/v1/**]
        C --> SV[Services]
        SV --> R[JPA repositories]
        SV --> M[Mail service<br/>SMTP]
    end
    A -- "/api (dev proxy)" --> F
    R --> DB[(PostgreSQL · Neon<br/>H2 for dev & tests)]
```

| Layer | Details |
|-------|---------|
| **Frontend** | Angular 21 (standalone components and feature modules), Tailwind CSS, FullCalendar, RxJS. Lazy-loaded `auth`, `etudiant`, `enseignant` and `admin` areas. `AuthGuard`, `RoleGuard` and `AdminGuard`, plus an HTTP interceptor that attaches the JWT and logs out on expiry. |
| **Backend** | Spring Boot 3.2, Java 17, Spring Security (stateless JWT, BCrypt), Spring Data JPA / Hibernate, Bean Validation, Spring Mail, Lombok. Code is organised by domain: `auth`, `student`, `enseignant`, `admin`, `shared`. |
| **Data** | PostgreSQL on Neon in production; in-memory H2 for local development and tests. `DataInitializer` seeds a realistic dataset: users, 44 rooms, events, clubs and reservations. |
| **Quality** | MockMvc integration tests on H2, Vitest unit tests for the Angular app, and a global exception handler that returns consistent JSON errors (400 / 401 / 403 / 404 / 409). |

<details>
<summary><b>REST API overview</b> (12 controllers, ~80 endpoints)</summary>

| Area | Base path | Who |
|------|-----------|-----|
| Auth: login, register, forgot / reset password | `/api/v1/auth` | public |
| Profile, password change | `/api/v1/profile` | any logged-in user |
| Notifications inbox | `/api/v1/notifications` | any logged-in user |
| Clubs, applications, club management | `/api/v1/clubs` | students, club leaders |
| Student events & registrations | `/api/v1/events`, `/api/v1/student` | students, club leaders |
| Administrative requests | `/api/v1/requests` | students, teachers |
| Rooms & availability | `/api/v1/salles` | teachers |
| Reservations | `/api/v1/reservations` | teachers (own), admin |
| Teacher events | `/api/v1/evenements` | teachers (own), admin |
| Document requests | `/api/v1/demandes-documents` | teachers (own), admin |
| Administration, analytics, notifications | `/api/v1/admin` | admin |

</details>

<details>
<summary><b>Project structure</b></summary>

```
CampusHub/
├── backend/campushub/              Spring Boot API
│   └── src/main/java/tn/enicarthage/campushub/
│       ├── auth/                   login, register, JWT, password reset
│       ├── student/                clubs, events, requests
│       ├── enseignant/             rooms, reservations, teacher events, documents
│       ├── admin/                  administration, analytics
│       ├── shared/                 users, profile, notifications, mail, errors
│       └── config/                 security, seed data
├── frontend/                       Angular app
│   └── src/app/
│       ├── core/                   auth service, guards, interceptor
│       ├── features/               auth · etudiant · enseignant · admin
│       └── shared/                 header, chatbot, notification bell, profile
└── docs/screenshots/
```

</details>

---

## 🚀 Getting started

**Requirements:** Java 17+, Node.js 20+ and npm. No database needed for local development.

```bash
# 1. Backend → http://localhost:8081 (in-memory H2 database, seeded on every start)
cd backend/campushub
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2

# 2. Frontend → http://localhost:4200 (proxies /api to :8081)
cd frontend
npm install
npm start
```

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@enicarthage.tn` | `admin123` |
| Teacher | `jean.dupont@enicarthage.tn` (also `sarra.bensalah@`, `sophie.martin@`, `karim.gharbi@`) | `enseignant123` |
| Student | `ahmed.benali@enicarthage.tn` (also `nour.trabelsi@`, `omar.jaziri@`, `yassine.msaada@`, …) | `etudiant123` |
| Student + club leader | `lina.sfar@enicarthage.tn` | `multi123` |

New students can also create an account from the login page.

### Using PostgreSQL / Neon

`backend/campushub/src/main/resources/application.properties` is git-ignored. Copy
`application.properties.example` next to it and fill it in, or set the environment variables
`DB_URL`, `DB_USERNAME`, `DB_PASSWORD` and `JWT_SECRET`. Then run `./mvnw spring-boot:run`.

Keep `spring.jpa.hibernate.ddl-auto=update`: `create` drops every table on each start. The
seeder only runs when the database is empty.

### Email (password reset)

Reset links are sent over SMTP. Set the following properties, or the environment variable
shown for each:

| Property | Env variable | Example |
|----------|--------------|---------|
| `spring.mail.host` | `MAIL_HOST` | `smtp.gmail.com` or `sandbox.smtp.mailtrap.io` |
| `spring.mail.port` | `MAIL_PORT` | `587` |
| `spring.mail.username` / `password` | `MAIL_USERNAME` / `MAIL_PASSWORD` | Gmail address + an **App Password** |
| `app.mail.from` | `MAIL_FROM` | `CampusHub <you@gmail.com>` |

Without a mail host (for example with the `h2` profile), the email and its link are written
to the backend log, so the flow still works locally.

### Running the tests

```bash
cd backend/campushub && ./mvnw test        # 16 integration tests (H2)
cd frontend && npx ng test --watch=false   # 49 tests
```

---

## 👥 Team

Built by second-year engineering students at **ENICarthage**:

| Member | Main contributions |
|--------|--------------------|
| **Nour Bribech** ([@nourbribech](https://github.com/nourbribech)) | Authentication, student & club-leader space, integration of the three branches, security hardening, password reset by email, tests |
| **Yassmin** ([@jaz56](https://github.com/jaz56)) | Teacher space: room booking, my reservations, smart calendar, chatbot assistant, statistics dashboard, document requests, ENICarthage branding |
| **Emna** ([@emnathouabtia](https://github.com/emnathouabtia)) | Admin space (backend and frontend), auth pages |

<div align="center">
<sub>ENICarthage · 2025–2026</sub>
</div>
