-- KinKeep core schema + family-scoped row-level security

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  family_code text not null,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  name text not null,
  quantity numeric not null default 0,
  unit text not null default 'pcs',
  low_stock_threshold numeric not null default 2,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicle_maintenance (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  title text not null,
  due_date date not null,
  notes text,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  name text not null,
  amount numeric not null,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  paid_at timestamptz,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vault_documents (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  file_name text not null,
  file_path text not null unique,
  mime_type text,
  category text not null default 'general',
  uploaded_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.safety_events (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  event_type text not null check (event_type in ('checkin', 'panic', 'watch_timeout')),
  message text not null,
  latitude double precision,
  longitude double precision,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.push_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  family_code text not null,
  expo_push_token text not null,
  device_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (expo_push_token)
);

create table if not exists public.push_dispatch_logs (
  id uuid primary key default gen_random_uuid(),
  family_code text not null,
  event_type text not null check (event_type in ('checkin', 'panic', 'watch_timeout')),
  title text not null,
  body text not null,
  sent_count integer not null default 0,
  success_count integer not null default 0,
  failure_count integer not null default 0,
  invalid_token_count integer not null default 0,
  invalid_tokens text[] not null default '{}',
  response jsonb,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists inventory_items_family_code_idx on public.inventory_items (family_code);
create index if not exists vehicle_maintenance_family_code_idx on public.vehicle_maintenance (family_code);
create index if not exists bills_family_code_idx on public.bills (family_code);
create index if not exists vault_documents_family_code_idx on public.vault_documents (family_code);
create index if not exists safety_events_family_code_idx on public.safety_events (family_code);
create index if not exists push_devices_family_code_idx on public.push_devices (family_code);
create index if not exists push_devices_user_id_idx on public.push_devices (user_id);
create index if not exists push_dispatch_logs_family_code_idx on public.push_dispatch_logs (family_code);

create or replace function public.current_family_code()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select family_code
  from public.profiles
  where id = auth.uid();
$$;

create or replace function public.set_timestamps()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_set_timestamps on public.profiles;
create trigger trg_profiles_set_timestamps
before update on public.profiles
for each row execute function public.set_timestamps();

drop trigger if exists trg_inventory_items_set_timestamps on public.inventory_items;
create trigger trg_inventory_items_set_timestamps
before update on public.inventory_items
for each row execute function public.set_timestamps();

drop trigger if exists trg_vehicle_maintenance_set_timestamps on public.vehicle_maintenance;
create trigger trg_vehicle_maintenance_set_timestamps
before update on public.vehicle_maintenance
for each row execute function public.set_timestamps();

drop trigger if exists trg_bills_set_timestamps on public.bills;
create trigger trg_bills_set_timestamps
before update on public.bills
for each row execute function public.set_timestamps();

alter table public.profiles enable row level security;
alter table public.inventory_items enable row level security;
alter table public.vehicle_maintenance enable row level security;
alter table public.bills enable row level security;
alter table public.vault_documents enable row level security;
alter table public.safety_events enable row level security;
alter table public.push_devices enable row level security;
alter table public.push_dispatch_logs enable row level security;

-- Profiles: users can read/update their own profile only
create policy if not exists profiles_select_own on public.profiles
for select using (id = auth.uid());

create policy if not exists profiles_insert_own on public.profiles
for insert with check (id = auth.uid());

create policy if not exists profiles_update_own on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

-- Shared family data policies
create policy if not exists inventory_items_family_select on public.inventory_items
for select using (family_code = public.current_family_code());

create policy if not exists inventory_items_family_insert on public.inventory_items
for insert with check (
  family_code = public.current_family_code()
  and created_by = auth.uid()
);

create policy if not exists inventory_items_family_update on public.inventory_items
for update using (family_code = public.current_family_code())
with check (family_code = public.current_family_code());

create policy if not exists inventory_items_family_delete on public.inventory_items
for delete using (family_code = public.current_family_code());

create policy if not exists vehicle_maintenance_family_select on public.vehicle_maintenance
for select using (family_code = public.current_family_code());

create policy if not exists vehicle_maintenance_family_insert on public.vehicle_maintenance
for insert with check (
  family_code = public.current_family_code()
  and created_by = auth.uid()
);

create policy if not exists vehicle_maintenance_family_update on public.vehicle_maintenance
for update using (family_code = public.current_family_code())
with check (family_code = public.current_family_code());

create policy if not exists vehicle_maintenance_family_delete on public.vehicle_maintenance
for delete using (family_code = public.current_family_code());

create policy if not exists bills_family_select on public.bills
for select using (family_code = public.current_family_code());

create policy if not exists bills_family_insert on public.bills
for insert with check (
  family_code = public.current_family_code()
  and created_by = auth.uid()
);

create policy if not exists bills_family_update on public.bills
for update using (family_code = public.current_family_code())
with check (family_code = public.current_family_code());

create policy if not exists bills_family_delete on public.bills
for delete using (family_code = public.current_family_code());

create policy if not exists vault_documents_family_select on public.vault_documents
for select using (family_code = public.current_family_code());

create policy if not exists vault_documents_family_insert on public.vault_documents
for insert with check (
  family_code = public.current_family_code()
  and uploaded_by = auth.uid()
);

create policy if not exists vault_documents_family_delete on public.vault_documents
for delete using (family_code = public.current_family_code());

create policy if not exists safety_events_family_select on public.safety_events
for select using (family_code = public.current_family_code());

create policy if not exists safety_events_family_insert on public.safety_events
for insert with check (
  family_code = public.current_family_code()
  and created_by = auth.uid()
);

create policy if not exists push_devices_select_own on public.push_devices
for select using (user_id = auth.uid());

create policy if not exists push_devices_insert_own on public.push_devices
for insert with check (
  user_id = auth.uid()
  and family_code = public.current_family_code()
);

create policy if not exists push_devices_update_own on public.push_devices
for update using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and family_code = public.current_family_code()
);

create policy if not exists push_devices_delete_own on public.push_devices
for delete using (user_id = auth.uid());

create policy if not exists push_dispatch_logs_family_select on public.push_dispatch_logs
for select using (family_code = public.current_family_code());

create policy if not exists push_dispatch_logs_family_insert on public.push_dispatch_logs
for insert with check (
  family_code = public.current_family_code()
  and created_by = auth.uid()
);

-- Storage bucket + policies for vault files
insert into storage.buckets (id, name, public)
values ('vault-docs', 'vault-docs', false)
on conflict (id) do nothing;

create policy if not exists vault_storage_select on storage.objects
for select to authenticated
using (
  bucket_id = 'vault-docs'
  and split_part(name, '/', 1) = public.current_family_code()
);

create policy if not exists vault_storage_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'vault-docs'
  and split_part(name, '/', 1) = public.current_family_code()
);

create policy if not exists vault_storage_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'vault-docs'
  and split_part(name, '/', 1) = public.current_family_code()
);

-- Automatic ownership/family defaults from authenticated user profile
create or replace function public.apply_family_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  family text;
begin
  select family_code into family from public.profiles where id = auth.uid();

  if family is null then
    raise exception 'Profile with family_code is required before writing family data.';
  end if;

  if tg_table_name = 'inventory_items' then
    new.created_by = coalesce(new.created_by, auth.uid());
  elsif tg_table_name = 'vehicle_maintenance' then
    new.created_by = coalesce(new.created_by, auth.uid());
  elsif tg_table_name = 'bills' then
    new.created_by = coalesce(new.created_by, auth.uid());
  elsif tg_table_name = 'vault_documents' then
    new.uploaded_by = coalesce(new.uploaded_by, auth.uid());
  elsif tg_table_name = 'safety_events' then
    new.created_by = coalesce(new.created_by, auth.uid());
  elsif tg_table_name = 'push_dispatch_logs' then
    new.created_by = coalesce(new.created_by, auth.uid());
  end if;

  new.family_code = coalesce(new.family_code, family);
  return new;
end;
$$;

drop trigger if exists trg_inventory_items_defaults on public.inventory_items;
create trigger trg_inventory_items_defaults
before insert on public.inventory_items
for each row execute function public.apply_family_defaults();

drop trigger if exists trg_vehicle_maintenance_defaults on public.vehicle_maintenance;
create trigger trg_vehicle_maintenance_defaults
before insert on public.vehicle_maintenance
for each row execute function public.apply_family_defaults();

drop trigger if exists trg_bills_defaults on public.bills;
create trigger trg_bills_defaults
before insert on public.bills
for each row execute function public.apply_family_defaults();

drop trigger if exists trg_vault_documents_defaults on public.vault_documents;
create trigger trg_vault_documents_defaults
before insert on public.vault_documents
for each row execute function public.apply_family_defaults();

drop trigger if exists trg_safety_events_defaults on public.safety_events;
create trigger trg_safety_events_defaults
before insert on public.safety_events
for each row execute function public.apply_family_defaults();

drop trigger if exists trg_push_dispatch_logs_defaults on public.push_dispatch_logs;
create trigger trg_push_dispatch_logs_defaults
before insert on public.push_dispatch_logs
for each row execute function public.apply_family_defaults();