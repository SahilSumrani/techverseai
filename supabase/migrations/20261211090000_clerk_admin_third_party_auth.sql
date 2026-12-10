-- Transitional Clerk admin authorization migration. The later
-- 20261211100000_clerk_team_identity.sql migration completes the Clerk-only
-- identity mapping for employee accounts and removes auth.users dependencies.

create or replace function public.techverse_current_email()
returns text language sql stable security invoker set search_path = '' as $function$
  select lower(btrim(coalesce(auth.jwt() ->> 'email', '')))
$function$;

create or replace function public.techverse_current_member_id()
returns uuid language sql stable security definer set search_path = '' as $function$
  select m.user_id
  from public.company_members m
  where m.active and lower(btrim(m.email)) = public.techverse_current_email()
  limit 1
$function$;

create or replace function public.is_techverse_manager()
returns boolean language sql stable security definer set search_path = '' as $function$
  select exists (
    select 1 from public.techverse_admins a
    where lower(btrim(a.email)) = public.techverse_current_email()
      and coalesce(a.role, 'owner') in ('owner', 'admin')
  ) or exists (
    select 1 from public.company_members m
    where lower(btrim(m.email)) = public.techverse_current_email()
      and m.active and m.role in ('owner', 'admin')
  )
$function$;

create or replace function public.techverse_current_role()
returns text language sql stable security definer set search_path = '' as $function$
  select coalesce(
    (select a.role from public.techverse_admins a where lower(btrim(a.email)) = public.techverse_current_email()),
    (select m.role from public.company_members m where lower(btrim(m.email)) = public.techverse_current_email() and m.active),
    'none'
  )
$function$;

create or replace function public.is_techverse_admin()
returns boolean language sql stable security definer set search_path = '' as $function$
  select public.is_techverse_manager()
$function$;

create or replace function public.techverse_set_member_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $function$
begin
  if public.techverse_current_member_id() is null then
    raise exception 'Sign in required.' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('employee', 'admin') then
    raise exception 'Only employee or admin access can be assigned.' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.techverse_admins a
    where lower(btrim(a.email)) = public.techverse_current_email() and a.role = 'owner'
  ) and not exists (
    select 1 from public.company_members m
    where lower(btrim(m.email)) = public.techverse_current_email() and m.active and m.role = 'owner'
  ) then
    raise exception 'Only the owner can change team roles.' using errcode = '42501';
  end if;
  if p_user_id = public.techverse_current_member_id() then
    raise exception 'You cannot change your own owner access.' using errcode = '42501';
  end if;
  update public.company_members set role = p_role, updated_at = now()
  where user_id = p_user_id and role <> 'owner';
  if not found then raise exception 'Member not found or owner access cannot be changed.' using errcode = 'P0002'; end if;
end;
$function$;

revoke all on function public.techverse_current_email() from public, anon;
revoke all on function public.techverse_current_member_id() from public, anon;
grant execute on function public.techverse_current_email() to authenticated;
grant execute on function public.techverse_current_member_id() to authenticated;
grant execute on function public.is_techverse_manager() to authenticated;
grant execute on function public.techverse_current_role() to authenticated;
grant execute on function public.techverse_set_member_role(uuid, text) to authenticated;
grant execute on function public.is_techverse_admin() to authenticated;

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
create policy tasks_manager_insert on public.company_tasks for insert to authenticated
with check (public.is_techverse_manager());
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
    and (public.is_techverse_manager() or t.assignee_id = public.techverse_current_member_id())
));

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
