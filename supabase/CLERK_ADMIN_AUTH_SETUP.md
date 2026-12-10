# Clerk only sign-in for admin and employee portals

Clerk authenticates every portal user. Supabase remains the database for contact leads and company workspace data; the browser does not sign in to Supabase Auth. Existing `company_members.user_id` UUIDs stay as internal profile IDs so task, payroll, notification, and work-log relationships remain intact.

## Required one-time configuration

1. In the Clerk **production** instance, open **Sessions → Customize session token**. Preserve any existing Clerk claims and add:

   ```json
   {
     "email": "{{user.primary_email_address}}",
     "email_verified": "{{user.email_verified}}",
     "role": "authenticated"
   }
   ```

   Supabase uses the subject and verified email from Clerk's signed token to link an invitation to the existing company profile. Supabase's Clerk integration requires `role: authenticated` when configuring the instance manually.

2. In Clerk, disable public sign-up for the production instance. The app's sign-in component also disables its sign-up flow. Employees join through owner-issued invitations only.
3. In Supabase, add the Clerk instance under **Authentication → Sign In/Up → Third-Party Auth**. Use the exact Clerk instance domain. Configure Clerk's **Connect with Supabase** integration as well if its dashboard offers it.
4. Apply `supabase/migrations/20261211100000_clerk_team_identity.sql` after the team portal tables already exist. It preserves team rows, assigns usernames, removes the `auth.users` dependency from team profiles, and links users to Clerk subjects at first authenticated access.
5. In Supabase Edge Function secrets, set `CLERK_SECRET_KEY` and `APP_ORIGIN=https://www.techverseai.in`. Keep the Clerk secret and Supabase service-role/secret key server-side. Vercel only needs `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY`.
6. Deploy the `team-admin` Edge Function and the website. Do not delete Supabase Auth users manually as part of this change; the migration removes the app's dependency without deleting identities or business records.

## Routing and access

- Owners and admins resolve to `/admindashboard/{username}`.
- Employees resolve to `/employee/{username}`.
- A signed-in Clerk user is linked to a profile by the email in the signed token; the URL username is checked against that profile and is never used as authorization.
- Only active linked profiles receive business data under row-level security. An unrelated Clerk user cannot create a team profile or gain access by changing a URL.
- The admin invitation form creates a pending employee profile and sends a Clerk invitation. Accepting it activates and links the profile; the invitation assigns the `employee` role server-side.

## Existing profile review

The migration derives readable usernames from each existing `full_name` (with a short stable suffix if names collide). Verify the two existing `company_members` email/name/role records before inviting more people. No existing row or team data is deleted.
