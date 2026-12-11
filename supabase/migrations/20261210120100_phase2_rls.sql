-- =====================================================================
-- al-nawras-german  |  Phase 2  |  Migration 2 of 3: RLS + guards
-- Security is enforced here, in the database. Frontend route guards
-- are convenience only; they are never the control.
-- =====================================================================
begin;

alter table public.profiles         enable row level security;
alter table public.services         enable row level security;
alter table public.service_requests enable row level security;
alter table public.contact_messages enable row level security;

-- ---------------------------------------------------------------------
-- Helpers. SECURITY DEFINER so they can read profiles without
-- recursing into profiles' own RLS. search_path pinned to '' so a
-- caller cannot hijack resolution.
-- ---------------------------------------------------------------------
create or replace function public.current_role_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
$$;

create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('admin', 'staff')
  )
$$;

create or replace function public.service_is_active(p_service_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.services s
    where s.id = p_service_id and s.is_active
  )
$$;

revoke all on function public.current_role_name()      from public;
revoke all on function public.is_admin()               from public;
revoke all on function public.is_staff_or_admin()      from public;
revoke all on function public.service_is_active(uuid)  from public;
grant execute on function public.current_role_name()      to authenticated;
grant execute on function public.is_admin()               to anon, authenticated;
grant execute on function public.is_staff_or_admin()      to authenticated;
grant execute on function public.service_is_active(uuid)  to anon, authenticated;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin
  on public.profiles for insert to authenticated
  with check (public.is_admin());

drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin
  on public.profiles for delete to authenticated
  using (public.is_admin());

-- A user can never hand themselves a role. Applies to end users only:
-- with no JWT (SQL editor / service role, e.g. creating the first
-- admin) auth.uid() is null and the guard stands aside.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile id cannot be changed' using errcode = '42501';
  end if;
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'only an administrator can change a profile role'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- New Auth users get a profile automatically, always as 'pending': a row that
-- exists so the app can say "this account has no access", and that grants
-- nothing. Signing up never yields staff or admin, even with public signup
-- enabled. raw_user_meta_data is never trusted for the role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- services: public reads active rows only; admin writes
-- ---------------------------------------------------------------------
drop policy if exists services_select_public_active on public.services;
create policy services_select_public_active
  on public.services for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists services_write_admin on public.services;
create policy services_write_admin
  on public.services for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- service_requests
-- ---------------------------------------------------------------------
-- Public may create a request, but only in the shape the form makes:
-- status forced to 'new', no admin notes, only an active service.
drop policy if exists service_requests_insert_public on public.service_requests;
create policy service_requests_insert_public
  on public.service_requests for insert to anon, authenticated
  with check (
    status = 'new'
    and admin_notes is null
    and (service_id is null or public.service_is_active(service_id))
  );

drop policy if exists service_requests_select_staff on public.service_requests;
create policy service_requests_select_staff
  on public.service_requests for select to authenticated
  using (public.is_staff_or_admin());

drop policy if exists service_requests_update_staff on public.service_requests;
create policy service_requests_update_staff
  on public.service_requests for update to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists service_requests_delete_admin on public.service_requests;
create policy service_requests_delete_admin
  on public.service_requests for delete to authenticated
  using (public.is_admin());

-- Staff may only touch status and internal notes. Customer data is
-- immutable for them, enforced here rather than in the UI.
create or replace function public.guard_request_staff_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() then
    if new.customer_name            is distinct from old.customer_name
    or new.phone                    is distinct from old.phone
    or new.governorate              is distinct from old.governorate
    or new.city                     is distinct from old.city
    or new.service_id               is distinct from old.service_id
    or new.problem_description      is distinct from old.problem_description
    or new.preferred_contact_method is distinct from old.preferred_contact_method
    or new.created_at               is distinct from old.created_at then
      raise exception 'staff may only change status and internal notes'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists service_requests_guard_staff_update on public.service_requests;
create trigger service_requests_guard_staff_update
  before update on public.service_requests
  for each row execute function public.guard_request_staff_update();

-- ---------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------
drop policy if exists contact_messages_insert_public on public.contact_messages;
create policy contact_messages_insert_public
  on public.contact_messages for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists contact_messages_select_staff on public.contact_messages;
create policy contact_messages_select_staff
  on public.contact_messages for select to authenticated
  using (public.is_staff_or_admin());

drop policy if exists contact_messages_update_staff on public.contact_messages;
create policy contact_messages_update_staff
  on public.contact_messages for update to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists contact_messages_delete_admin on public.contact_messages;
create policy contact_messages_delete_admin
  on public.contact_messages for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- Table privileges. RLS filters rows; grants decide which verb is even
-- reachable. anon gets insert-only on the two public forms.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on public.profiles         from anon;
revoke all on public.service_requests from anon;
revoke all on public.contact_messages from anon;
grant select on public.services        to anon;
grant insert on public.service_requests to anon;
grant insert on public.contact_messages to anon;

grant select, insert, update, delete on public.profiles         to authenticated;
grant select, insert, update, delete on public.services         to authenticated;
grant select, insert, update, delete on public.service_requests to authenticated;
grant select, insert, update, delete on public.contact_messages to authenticated;

commit;
