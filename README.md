# ProFolio — Full-Stack Resume Builder (CS4032 Semester Project)

**CS4032 Web Programming · BS Cyber Security · Semester 4 · Fall 2026**

| | |
|---|---|
| **Group number** | G<<GROUP_NO>> |
| **Topic** | Resume builder (ProFolio) — Assignment 3 frontend turned full-stack |
| **Members** | <<Member 1 name>> (<<roll 1>>) · <<Member 2 name>> (<<roll 2>>) · Ezzah Duaa (24i-2124) |
| **Repository** | <<GitHub/GitLab link>> |
| **Video demo** | <<Google Drive link — Anyone with the link, Viewer>> |
| **Live deployment** | Not claimed (or: <<Vercel link>>) |

> Replace every `<<...>>` above before submitting.

## Features
- **USER (job seeker):** register, log in/out, create / edit / delete / preview / print their own resumes, tag them, choose whether a resume is *visible to recruiters*, search / filter / sort on the dashboard, send a contact message.
- **RECRUITER (third role, bonus):** own page `/recruiter` — search public resumes by name / job title / skill / tag (paginated), view them, keep a private shortlist with notes. Cannot see private resumes or edit anything.
- **ADMIN:** `/admin` dashboard — manage users (set role USER / RECRUITER / ADMIN, delete), tags, contact messages, view or delete any resume. Can also open `/recruiter`.
- Roles are stored in the database (`User.role`). Self-registration can only create `USER` or `RECRUITER`; `ADMIN` can only be granted by an admin.
- **GitHub OAuth (bonus, optional):** "Continue with GitHub" appears on login/register when `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` are set.

## Stack
Next.js 16 (App Router, `proxy.ts`) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · MongoDB · Auth.js v5 (`next-auth`, Credentials + GitHub providers, JWT sessions) · bcryptjs · zod

## Setup (local)
Requires **Node.js 20+** and a **MongoDB** database. Easiest: a free MongoDB Atlas cluster (local MongoDB also works but must run as a replica set — see `.env.example`).

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then fill DATABASE_URL and AUTH_SECRET
npx prisma db push          # creates collections + unique indexes (MongoDB replacement for `migrate dev`)
npx prisma db seed          # demo accounts + 24 resumes, tags, templates, shortlist, messages
npm run dev                 # http://localhost:3000
npx prisma studio           # optional: browse the DB (passwords are bcrypt hashes)
```
> `npx prisma migrate dev` does **not** work with MongoDB (Prisma: *"The mongodb provider is not supported with this command"*). `prisma db push` is the MongoDB equivalent — see `prisma/migrations/README.md`.

## Test logins
| Role | Email | Password |
|---|---|---|
| ADMIN | admin@test.com | Admin@123 |
| USER | user@test.com | User@123 |
| USER (second, for ownership tests) | user2@test.com | User@123 |
| RECRUITER | recruiter@test.com | Recruiter@123 |

## Database (Prisma models)
`User`, `Resume`, `Tag`, `Template`, `ContactMessage`, `Shortlist` — ERD in `docs/erd.png`.
- **One-to-many:** User → Resume, User (recruiter) → Shortlist, Resume → Shortlist
- **Many-to-many:** Resume ↔ Tag (implicit, `tagIds`/`resumeIds`), Recruiter ↔ Resume (explicit join model `Shortlist` with a note)
- One shared Prisma Client in `lib/prisma.ts`.

## Routes (pages)
| Route | Access |
|---|---|
| `/`, `/about`, `/contact`, `/templates`, `/resume/[id]` (static samples) | Public |
| `/login`, `/register` | Public — logged-in users are redirected to their home (`/dashboard`, `/recruiter` or `/admin`) |
| `/dashboard`, `/editor`, `/editor?id=`, `/preview?id=` | Login required; editor = owner only; preview = owner, ADMIN, or RECRUITER if the resume is public |
| `/recruiter` | RECRUITER or ADMIN (others get 403) |
| `/admin` | ADMIN only (others get 403) |
| `/forbidden` | 403 page |

Logged-out users opening a protected page are sent to `/login?callbackUrl=<page>` and returned there after login.

## API endpoints
Errors always look like `{ "error": "message" }`. Status codes: 200/201 success, 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 duplicate, 500 server error.
A ready-made **Postman collection** is in `docs/ProFolio.postman_collection.json` (run a *Login* request first — Postman keeps the session cookie).

| Method | Path | Auth | Role | Body | Response |
|---|---|---|---|---|---|
| POST | /api/auth/register | No | – | name, email, password, accountType? (USER/RECRUITER) | 201 `{user}` / 400 / 409 |
| POST | /api/auth/login | No | – | email, password | 200 `{user}` + session cookie / 400 / 401 |
| POST | /api/auth/logout | No | – | – | 200 |
| GET/POST | /api/auth/* (session, csrf, callback/github…) | – | – | Auth.js handlers | Auth.js |
| GET | /api/me | Yes | any | – | 200 `{user}` / 401 |
| GET | /api/resumes?q=&template=&tag=&sort=&page=&limit= | Yes | USER (own) / ADMIN (all) | – | 200 `{data,page,limit,total,totalPages}` / 401 |
| POST | /api/resumes | Yes | any | resume fields | 201 / 400 / 401 |
| GET | /api/resumes/:id | Yes | owner, ADMIN, RECRUITER (public only) | – | 200 / 401 / 403 / 404 |
| PUT | /api/resumes/:id | Yes | owner | full resume | 200 / 400 / 401 / 403 / 404 |
| PATCH | /api/resumes/:id | Yes | owner | partial resume | 200 / 400 / 401 / 403 / 404 |
| DELETE | /api/resumes/:id | Yes | owner or ADMIN | – | 200 / 401 / 403 / 404 |
| GET | /api/recruiter/resumes?q=&tag=&page=&limit= | Yes | RECRUITER, ADMIN | – | 200 paginated / 401 / 403 |
| GET | /api/shortlist | Yes | RECRUITER (own) | – | 200 / 401 / 403 |
| POST | /api/shortlist | Yes | RECRUITER | resumeId, note? | 201 / 400 / 404 / 409 |
| PATCH | /api/shortlist/:id | Yes | RECRUITER (own entry) | note | 200 / 400 / 403 / 404 |
| DELETE | /api/shortlist/:id | Yes | RECRUITER (own entry) | – | 200 / 403 / 404 |
| GET | /api/templates | No | – | – | 200 |
| GET | /api/tags | Yes | any | – | 200 / 401 |
| POST | /api/tags | Yes | ADMIN | name | 201 / 400 / 403 / 409 |
| DELETE | /api/tags/:id | Yes | ADMIN | – | 200 / 403 / 404 |
| POST | /api/contact | No | – | name, email, subject?, message | 201 / 400 |
| GET | /api/admin/users | Yes | ADMIN | – | 200 / 401 / 403 |
| PATCH | /api/admin/users/:id | Yes | ADMIN | role | 200 / 400 / 403 / 404 |
| DELETE | /api/admin/users/:id | Yes | ADMIN | – | 200 / 400 / 403 / 404 |
| GET | /api/admin/messages | Yes | ADMIN | – | 200 / 401 / 403 |
| DELETE | /api/admin/messages/:id | Yes | ADMIN | – | 200 / 403 / 404 |

## Server Actions (`app/actions/`)
`registerAction`, `loginAction`, `githubLoginAction`, `logoutAction` (auth) · `saveResumeAction`, `deleteResumeAction` (resume) · `contactAction` · `shortlistAction`, `removeShortlistAction` (recruiter) · `setRoleAction`, `deleteUserAction`, `addTagAction`, `deleteTagAction`, `deleteMessageAction` (admin).
Each one checks the session and role on the server (`requireUser` / `requireRecruiter` / `requireAdmin` in `lib/session.ts`). Form feedback uses `useActionState`.

## Security design
1. **`proxy.ts`** (first check only): redirects logged-out users to `/login?callbackUrl=…`, logged-in users away from `/login` & `/register`, and rewrites to the 403 page for the wrong role on `/admin/*` and `/recruiter/*`.
2. **Every Server Component, Route Handler and Server Action re-checks** the session and re-reads the user + role from the database (`getCurrentUser`), so a role change or deleted account takes effect immediately.
3. **Ownership:** `lib/resume-service.ts#loadResume` — a user can only read/edit/delete their own resumes; changing the id in the URL gives 403/404. Recruiters' shortlist queries are always filtered by their own id.
4. Passwords hashed with **bcrypt** (cost 10); `passwordHash` is never selected in any response (Prisma `select`).
5. All input validated with **zod** (`lib/validation.ts`); `callbackUrl` only accepts same-site paths (no open redirect).
6. Secrets live in `.env` (git-ignored); `.env.example` has placeholders. `error.tsx` boundaries show a friendly message — never a stack trace.

## Contribution table
| Member | Built |
|---|---|
| <<Member 1>> (<<roll>>) | Prisma schema, seed script, ERD, `lib/prisma.ts`, admin dashboard |
| <<Member 2>> (<<roll>>) | Auth.js config (`auth.ts`, `auth.config.ts`), register/login/logout, `lib/session.ts`, `proxy.ts`, authorisation, recruiter role |
| Ezzah Duaa (24i-2124) | API Route Handlers, Server Actions, dashboard/editor/preview pages, validation, README, Postman collection |

## Project structure
```
app/            pages, Route Handlers (app/api), Server Actions (app/actions)
components/     UI and client components (AuthForm, ResumeEditor, ShortlistForm, ...)
lib/            prisma client, session helpers, validation (zod), services
prisma/         schema.prisma, seed.ts, migrations/README.md
docs/           erd.png (final ERD), erd.dot, ERD.md, ProFolio.postman_collection.json
auth.ts         Auth.js: Credentials + GitHub providers, callbacks
auth.config.ts  shared Auth.js settings (used by proxy.ts)
proxy.ts        first-layer route protection
```

## AI tools used
Claude (Anthropic) — used to scaffold and review the backend (Prisma schema, Route Handlers, Server Actions, Auth.js/proxy, recruiter role) and to draft documentation. All members reviewed the code and can explain it.
