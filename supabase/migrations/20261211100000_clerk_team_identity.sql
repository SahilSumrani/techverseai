-- Clerk owns authentication; Supabase stores team profiles and business data.
-- Existing company_members.user_id values remain stable internal profile IDs so
-- task, payroll, notification, and work-log foreign keys keep their meaning.

alter table public.company_members alter column user_id set default gen_random_uuid();
alter table public.company_members add column if not exists clerk_user_id text;
alter table public.company_members add column if not exists username text;
alter table public.company_members add column if not exists invitation_status text not null default 'active';
alter table public.company_members add column if not exists clerk_invitation_id text;
alter table public.company_members add column if not exists last_seen_at timestamptz;

do $block$
declare constraint_name text;
begin
  for constraint_name in
    select c.conname from pg_constraint c
    where c.conrelid = 'public.company_members'::regclass and c.contype = 'f'
      and c.confrelid = 'auth.users'::regclass
  loop
    execute format('alter table public.company_members drop constraint %I', constraint_name);
  end loop;
end;
$block$;

-- Derive readable routes for existing profiles, retaining all existing rows.
with cleaned as (
  select user_id,
    left(coalesce(nullif(trim(both '_' from regexp_replace(lower(coalesce(full_name, email)), '[^a-z0-9]+', '_', 'g')), ''), 'member'), 23) as base
  from public.company_members where username is null
), numbered as (
  select user_id, base, row_number() over (partition by base order by user_id) as duplicate_number
  from cleaned
)
update public.company_members m
set username = case when n.duplicate_number = 1 and length(n.base) > 1 then n.base else n.base || '_' || right(m.user_id::text, 6) end
from numbered n where m.user_id = n.user_id;

alter table public.company_members alter column username set not null;
alter table public.company_members add constraint company_members_username_format
  check (username ~ '^[a-z0-9][a-z0-9_-]{1,29}$');
alter table public.company_members add constraint company_members_invitation_status_check
  check (invitation_status in ('pending', 'active', 'revoked'));
create unique index if not exists company_members_username_lower_key on public.company_members (lower(username));
create unique index if not exists company_members_clerk_user_id_key on public.company_members (clerk_user_id) where clerk_user_id is not null;
create unique index if not exists company_members_clerk_invitation_id_key on public.company_members (clerk_invitation_id) where clerk_invitation_id is not null;
create unique index if not exists company_members_email_lower_key on public.company_members (lower(btrim(email)));

-- One lightweight activity stream powers the admin live feed and each
-- employee's own dashboard. It stores action summaries, never payroll values.
create table if not exists public.team_activity_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.company_members(user_id) on delete set null,
  actor_name text not null default 'Team member',
  event_type text not null,
  summary text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists team_activity_events_created_idx on public.team_activity_events (created_at desc);
create index if not exists team_activity_events_actor_created_idx on public.team_activity_events (actor_id, created_at desc);

drop trigger if exists techverse_auth_user_bootstrap on auth.users;
drop trigger if exists techverse_auth_user_bootstrap_email on auth.users;
drop function if exists public.techverse_bootstrap_owner();

create or replace function public.techverse_current_email()
returns text language sql stable security invoker set search_path = '' as $function$
  select lower(btrim(coalesce(auth.jwt() ->> 'email', '')))
$function$;

create or replace function public.techverse_current_member_id()
returns uuid language sql stable security definer set search_path = '' as $function$
  select m.user_id from public.company_members m
  where m.active and m.invitation_status = 'active'
    and m.clerk_user_id = (auth.jwt() ->> 'sub')
  limit 1
$function$;

create or replace function public.techverse_claim_current_member(p_username text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $function$
declare member public.company_members%rowtype; subject text; verified_email text;
begin
  subject := nullif(auth.jwt() ->> 'sub', '');
  verified_email := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  if subject is null or verified_email = '' or (auth.jwt() ->> 'email_verified') is distinct from 'true' then
    raise exception 'A valid Clerk session with a verified email is required.' using errcode = '42501';
  end if;
  select * into member from public.company_members m
  where lower(btrim(m.email)) = verified_email
    and (p_username is null or lower(m.username) = lower(p_username))
    and ((m.active and m.invitation_status = 'active') or m.invitation_status = 'pending')
    and (m.clerk_user_id is null or m.clerk_user_id = subject)
  for update;
  if not found then
    raise exception 'This Clerk identity is not linked to an invited TechVerse team profile.' using errcode = '42501';
  end if;
  update public.company_members set clerk_user_id = subject, active = true,
    invitation_status = 'active', updated_at = now(), last_seen_at = now()
  where user_id = member.user_id
  returning * into member;
  if not exists (select 1 from public.team_activity_events e
      where e.actor_id = member.user_id and e.event_type = 'signed_in'
        and e.created_at > now() - interval '30 minutes') then
    insert into public.team_activity_events (actor_id, actor_name, event_type, summary, entity_type, entity_id)
    values (member.user_id, member.full_name, 'signed_in', 'Signed in to the workspace', 'member', member.user_id);
  end if;
  return jsonb_build_object('user_id', member.user_id, 'username', member.username,
    'email', member.email, 'full_name', member.full_name, 'role', member.role,
    'active', member.active, 'invitation_status', member.invitation_status);
end;
$function$;

create or replace function public.is_techverse_manager()
returns boolean language sql stable security definer set search_path = '' as $function$
  select exists (
    select 1 from public.company_members m
    where m.clerk_user_id = (auth.jwt() ->> 'sub') and m.active
      and m.invitation_status = 'active' and m.role in ('owner', 'admin')
  )
$function$;

create or replace function public.techverse_current_role()
returns text language sql stable security definer set search_path = '' as $function$
  select coalesce((select m.role from public.company_members m
    where m.clerk_user_id = (auth.jwt() ->> 'sub') and m.active
      and m.invitation_status = 'active' limit 1), 'none')
$function$;

create or replace function public.is_techverse_admin()
returns boolean language sql stable security definer set search_path = '' as $function$
  select public.is_techverse_manager()
$function$;

create or replace function public.techverse_set_member_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $function$
begin
  if public.techverse_current_member_id() is null then raise exception 'Sign in required.' using errcode = '42501'; end if;
  if p_role not in ('employee', 'admin') then raise exception 'Only employee or admin access can be assigned.' using errcode = '22023'; end if;
  if public.techverse_current_role() <> 'owner' then raise exception 'Only the owner can change team roles.' using errcode = '42501'; end if;
  if p_user_id = public.techverse_current_member_id() then raise exception 'You cannot change your own owner access.' using errcode = '42501'; end if;
  update public.company_members set role = p_role, updated_at = now()
    where user_id = p_user_id and role <> 'owner';
  if not found then raise exception 'Member not found or owner access cannot be changed.' using errcode = 'P0002'; end if;
end;
$function$;

revoke all on function public.techverse_current_email() from public, anon;
revoke all on function public.techverse_current_member_id() from public, anon;
revoke all on function public.techverse_claim_current_member(text) from public, anon;
revoke all on function public.is_techverse_manager() from public, anon;
revoke all on function public.techverse_current_role() from public, anon;
revoke all on function public.is_techverse_admin() from public, anon;
revoke all on function public.techverse_set_member_role(uuid, text) from public, anon;
grant execute on function public.techverse_current_email() to authenticated;
grant execute on function public.techverse_current_member_id() to authenticated;
grant execute on function public.techverse_claim_current_member(text) to authenticated;
grant execute on function public.is_techverse_manager() to authenticated;
grant execute on function public.techverse_current_role() to authenticated;
grant execute on function public.is_techverse_admin() to authenticated;
grant execute on function public.techverse_set_member_role(uuid, text) to authenticated;

alter table public.company_members enable row level security;
alter table public.company_tasks enable row level security;
alter table public.work_logs enable row level security;
alter table public.payroll_records enable row level security;
alter table public.company_notifications enable row level security;
alter table public.team_activity_events enable row level security;

alter table public.company_tasks alter column assigned_by set default public.techverse_current_member_id();
alter table public.work_logs alter column employee_id set default public.techverse_current_member_id();
alter table public.payroll_records alter column created_by set default public.techverse_current_member_id();

drop policy if exists members_read_company on public.company_members;
create policy members_read_company on public.company_members for select to authenticated
  using (public.is_techverse_manager() or user_id = public.techverse_current_member_id());
drop policy if exists members_manage_company on public.company_members;
create policy members_manage_company on public.company_members for all to authenticated
  using (public.is_techverse_manager()) with check (public.is_techverse_manager());

drop policy if exists tasks_read_company on public.company_tasks;
create policy tasks_read_company on public.company_tasks for select to authenticated
  using (public.is_techverse_manager() or assignee_id = public.techverse_current_member_id());
drop policy if exists tasks_manager_insert on public.company_tasks;
create policy tasks_manager_insert on public.company_tasks for insert to authenticated with check (public.is_techverse_manager());
drop policy if exists tasks_manager_update on public.company_tasks;
create policy tasks_manager_update on public.company_tasks for update to authenticated
  using (public.is_techverse_manager()) with check (public.is_techverse_manager());
drop policy if exists tasks_employee_progress on public.company_tasks;
create policy tasks_employee_progress on public.company_tasks for update to authenticated
  using (assignee_id = public.techverse_current_member_id()) with check (assignee_id = public.techverse_current_member_id());
drop policy if exists tasks_manager_delete on public.company_tasks;
create policy tasks_manager_delete on public.company_tasks for delete to authenticated using (public.is_techverse_manager());

drop policy if exists work_logs_read on public.work_logs;
create policy work_logs_read on public.work_logs for select to authenticated
  using (public.is_techverse_manager() or employee_id = public.techverse_current_member_id());
drop policy if exists work_logs_insert on public.work_logs;
create policy work_logs_insert on public.work_logs for insert to authenticated
  with check (employee_id = public.techverse_current_member_id() and exists (
    select 1 from public.company_tasks t where t.id = task_id
      and (public.is_techverse_manager() or t.assignee_id = public.techverse_current_member_id())));

drop policy if exists payroll_read on public.payroll_records;
create policy payroll_read on public.payroll_records for select to authenticated
  using (public.is_techverse_manager() or employee_id = public.techverse_current_member_id());
drop policy if exists payroll_manager_manage on public.payroll_records;
create policy payroll_manager_manage on public.payroll_records for all to authenticated
  using (public.is_techverse_manager()) with check (public.is_techverse_manager());

drop policy if exists notifications_read on public.company_notifications;
create policy notifications_read on public.company_notifications for select to authenticated
  using (public.is_techverse_manager() or recipient_id = public.techverse_current_member_id());
drop policy if exists notifications_manager_insert on public.company_notifications;
create policy notifications_manager_insert on public.company_notifications for insert to authenticated
  with check (public.is_techverse_manager());
drop policy if exists notifications_read_self on public.company_notifications;
create policy notifications_read_self on public.company_notifications for update to authenticated
  using (recipient_id = public.techverse_current_member_id()) with check (recipient_id = public.techverse_current_member_id());

-- No signup/API user can create team profiles directly; only the server-side
-- invitation function uses the service key to create pending employee records.
revoke insert, delete on public.company_members from authenticated;
revoke update (role, clerk_user_id, username, invitation_status, clerk_invitation_id, email, active) on public.company_members from authenticated;

revoke all on public.team_activity_events from anon, authenticated;
grant select on public.team_activity_events to authenticated;
drop policy if exists team_activity_read on public.team_activity_events;
create policy team_activity_read on public.team_activity_events for select to authenticated
  using (public.is_techverse_manager() or actor_id = public.techverse_current_member_id());

create or replace function public.techverse_log_team_activity()
returns trigger language plpgsql security definer set search_path = '' as $function$
declare
  actor uuid;
  actor_label text;
  current_row jsonb;
  previous_row jsonb;
  entity uuid;
  summary_text text;
  type_text text;
begin
  actor := public.techverse_current_member_id();
  if actor is null then return new; end if;
  select m.full_name into actor_label from public.company_members m where m.user_id = actor;
  if tg_op = 'DELETE' then previous_row := to_jsonb(old); current_row := '{}'::jsonb;
  elsif tg_op = 'INSERT' then current_row := to_jsonb(new); previous_row := '{}'::jsonb;
  else current_row := to_jsonb(new); previous_row := to_jsonb(old); end if;

  if tg_table_name = 'company_tasks' then
    entity := coalesce(nullif(current_row->>'id','')::uuid, nullif(previous_row->>'id','')::uuid);
    if tg_op = 'INSERT' then
      type_text := 'task_assigned';
      summary_text := 'Assigned “' || coalesce(current_row->>'title', 'a task') || '”';
    elsif previous_row->>'status' is distinct from current_row->>'status' then
      type_text := 'task_status';
      summary_text := 'Moved “' || coalesce(current_row->>'title', 'a task') || '” to ' || replace(coalesce(current_row->>'status', 'updated'), '_', ' ');
    elsif previous_row->>'progress' is distinct from current_row->>'progress' then
      type_text := 'task_progress';
      summary_text := 'Updated “' || coalesce(current_row->>'title', 'a task') || '” to ' || coalesce(current_row->>'progress', '0') || '%';
    else
      type_text := 'task_updated';
      summary_text := 'Updated “' || coalesce(current_row->>'title', 'a task') || '”';
    end if;
  elsif tg_table_name = 'work_logs' then
    entity := nullif(current_row->>'task_id','')::uuid;
    type_text := 'time_logged';
    summary_text := 'Logged ' || coalesce(current_row->>'minutes', '0') || ' minutes on a task';
  elsif tg_table_name = 'company_notifications' then
    entity := nullif(current_row->>'id','')::uuid;
    type_text := 'team_update';
    summary_text := 'Sent a team update: “' || coalesce(current_row->>'title', 'Update') || '”';
  else
    entity := nullif(current_row->>'id','')::uuid;
    type_text := 'pay_record';
    summary_text := 'Updated a pay record';
  end if;

  insert into public.team_activity_events (actor_id, actor_name, event_type, summary, entity_type, entity_id)
  values (actor, coalesce(actor_label, 'Team member'), type_text, summary_text, tg_table_name, entity);
  return new;
end;
$function$;

revoke all on function public.techverse_log_team_activity() from public, anon, authenticated;
drop trigger if exists techverse_task_activity on public.company_tasks;
create trigger techverse_task_activity after insert or update on public.company_tasks
  for each row execute function public.techverse_log_team_activity();
drop trigger if exists techverse_work_log_activity on public.work_logs;
create trigger techverse_work_log_activity after insert on public.work_logs
  for each row execute function public.techverse_log_team_activity();
drop trigger if exists techverse_notification_activity on public.company_notifications;
create trigger techverse_notification_activity after insert on public.company_notifications
  for each row execute function public.techverse_log_team_activity();
drop trigger if exists techverse_payroll_activity on public.payroll_records;
create trigger techverse_payroll_activity after insert or update on public.payroll_records
  for each row execute function public.techverse_log_team_activity();

do $block$
begin
  alter publication supabase_realtime add table public.team_activity_events;
exception when duplicate_object then null;
end;
$block$;
