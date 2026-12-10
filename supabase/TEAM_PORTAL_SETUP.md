# TechVerse AI team portal

Clerk handles owner/admin/employee sign-in and employee invitations. Supabase is the database only. Follow [CLERK_ADMIN_AUTH_SETUP.md](CLERK_ADMIN_AUTH_SETUP.md) for the required Clerk, Supabase, Vercel, and Edge Function setup.

For a new database, run these in order:

1. `techverse_admin_leads.sql`
2. `techverse_team_portal.sql`
3. `migrations/20261211100000_clerk_team_identity.sql`

For the existing database, apply the Clerk identity migration only after confirming the team portal tables exist. It preserves member IDs and business records, adds usernames, and maps Clerk subjects to existing team profiles by signed email claim. It does not delete any Supabase Auth users.

## Included capabilities

- Admin/owner: employee directory, Clerk invitations, in-app announcements, task assignments, workload/time totals, private salary records, and contact leads.
- Employee: task progress, time logging, in-app notifications, and own pay records.
- Row-level security scopes employee data to the linked team profile; managers see company team data and manage salary records.
- Realtime updates cover tasks, notifications, member profiles, payroll, and work logs.
- Optional task/announcement email uses Resend; in-app notifications work without it.

Salary records are bookkeeping only; this portal does not transfer funds, calculate tax, or run statutory payroll.
