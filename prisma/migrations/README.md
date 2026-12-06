# Migrations (MongoDB)

Prisma's SQL migration engine (`prisma migrate dev`) **does not support MongoDB** — it fails with
`Error: The "mongodb" provider is not supported with this command.`. MongoDB has no fixed table structure,
so there are no SQL migration files to generate.

For MongoDB the Prisma workflow is:

```bash
npx prisma db push    # creates the collections + unique indexes defined in schema.prisma
npx prisma db seed    # inserts the demo data (prisma/seed.ts)
```

`prisma/schema.prisma` is the single, version-controlled source of truth for the database shape.
Every schema change is committed to git together with the code that uses it, which plays the role
of a migration history.

## Schema history

| Change | What it did |
|---|---|
| 0001 initial | `User` (role USER/ADMIN), `Resume`, `Tag` (M:N with Resume), `Template`, `ContactMessage` |
| 0002 recruiter role | Added `RECRUITER` to `Role`, `Resume.isPublic`, the `Shortlist` join model (recruiter ↔ resume, unique pair), optional `User.passwordHash` + `User.image` for GitHub OAuth accounts |

Indexes created by `db push`: `User.email` (unique), `Tag.name` (unique), `Template.slug` (unique),
`Shortlist(recruiterId, resumeId)` (unique).
