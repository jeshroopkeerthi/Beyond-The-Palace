-- Beyond the Palace — Supabase Schema & RLS Policies
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query

create extension if not exists "pgcrypto";

-- 1. User profiles (auto-populated on sign-up)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  portal text not null check (portal in ('traveler', 'artisan', 'admin')) default 'traveler',
  approval_status text not null check (approval_status in ('pending', 'approved', 'rejected')) default 'approved',
  license_file_name text,
  license_data_url text,
  rejection_reason text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migrations for existing installations
alter table public.profiles drop constraint if exists profiles_portal_check;
alter table public.profiles add constraint profiles_portal_check check (portal in ('traveler', 'artisan', 'admin'));
alter table public.profiles add column if not exists approval_status text not null default 'approved';
alter table public.profiles drop constraint if exists profiles_approval_status_check;
alter table public.profiles add constraint profiles_approval_status_check check (approval_status in ('pending', 'approved', 'rejected'));
alter table public.profiles add column if not exists license_file_name text;
alter table public.profiles add column if not exists license_data_url text;
alter table public.profiles add column if not exists rejection_reason text;
alter table public.profiles add column if not exists approved_at timestamptz;

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and portal = 'admin'
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_portal text;
begin
  requested_portal := case
    when new.raw_user_meta_data->>'portal' in ('traveler', 'artisan', 'admin')
      then new.raw_user_meta_data->>'portal'
    else 'traveler'
  end;

  -- Never allow self-registration as admin from client metadata
  if requested_portal = 'admin' then
    requested_portal := 'traveler';
  end if;

  insert into public.profiles (
    id,
    email,
    display_name,
    portal,
    approval_status,
    license_file_name,
    license_data_url
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data->>'display_name',
      new.raw_user_meta_data->>'full_name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    requested_portal,
    case when requested_portal = 'artisan' then 'pending' else 'approved' end,
    new.raw_user_meta_data->>'license_file_name',
    new.raw_user_meta_data->>'license_data_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Spots (artisan studios, culinary stops, heritage sites)
create table if not exists public.spots (
  id uuid primary key default gen_random_uuid(),
  artisan_user_id uuid references auth.users(id) on delete set null,
  name text not null,
  short_name text not null,
  neighborhood text not null,
  category text not null check (category in ('craft', 'food', 'heritage')) default 'craft',
  art text not null check (art in ('ganjifa', 'inlay', 'silk', 'tiffin', 'lacquer', 'stepwell')) default 'ganjifa',
  artisan text not null,
  artisan_role text not null default 'Local Host',
  gi_tagged boolean not null default false,
  certification_id text,
  status text not null check (status in ('open', 'later', 'closed')) default 'open',
  opens_at text,
  duration integer not null default 45 check (duration > 0),
  price integer not null default 0 check (price >= 0),
  artifact_price_min integer check (artifact_price_min is null or artifact_price_min >= 0),
  artifact_price_max integer check (artifact_price_max is null or artifact_price_max >= 0),
  experience_label text not null default 'Drop-in demo',
  distance text not null default '',
  walk_from_palace integer not null default 0 check (walk_from_palace >= 0),
  lat double precision not null,
  lng double precision not null,
  story text not null default '',
  description text not null default '',
  address text not null default '',
  kannada_transcript text not null default '',
  english_transcript text not null default '',
  materials text[] not null default '{}',
  hours integer not null default 1 check (hours >= 0),
  slots text[] not null default '{}',
  upi_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.spots add column if not exists artifact_price_min integer;
alter table public.spots add column if not exists artifact_price_max integer;

alter table public.spots enable row level security;

drop policy if exists "Anyone can view spots" on public.spots;
create policy "Anyone can view spots"
  on public.spots for select
  using (true);

drop policy if exists "Artisans can create own spots" on public.spots;
create policy "Artisans can create own spots"
  on public.spots for insert
  with check (auth.uid() = artisan_user_id);

drop policy if exists "Artisans can update own spots" on public.spots;
create policy "Artisans can update own spots"
  on public.spots for update
  using (auth.uid() = artisan_user_id);

drop policy if exists "Artisans can delete own spots" on public.spots;
create policy "Artisans can delete own spots"
  on public.spots for delete
  using (auth.uid() = artisan_user_id);

-- 3. Traveler trail stops
create table if not exists public.trail_items (
  id uuid primary key default gen_random_uuid(),
  traveler_user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid not null references public.spots(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (traveler_user_id, spot_id)
);

alter table public.trail_items enable row level security;

drop policy if exists "Travelers manage own trail items" on public.trail_items;
create policy "Travelers manage own trail items"
  on public.trail_items for all
  using (auth.uid() = traveler_user_id)
  with check (auth.uid() = traveler_user_id);

-- 4. Direct bookings & passes
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  traveler_user_id uuid not null references auth.users(id) on delete cascade,
  guest_name text not null default 'Guest',
  slot text not null,
  guests integer not null check (guests between 1 and 4),
  amount integer not null check (amount >= 0),
  platform_fee integer not null default 0,
  pass_code text not null unique,
  status text not null check (status in ('confirmed', 'cancelled')) default 'confirmed',
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

drop policy if exists "Travelers and studio owners can view bookings" on public.bookings;
create policy "Travelers and studio owners can view bookings"
  on public.bookings for select
  using (
    auth.uid() = traveler_user_id
    or public.is_admin()
    or exists (
      select 1 from public.spots
      where spots.id = bookings.spot_id
        and spots.artisan_user_id = auth.uid()
    )
  );

drop policy if exists "Travelers can create bookings" on public.bookings;
create policy "Travelers can create bookings"
  on public.bookings for insert
  with check (auth.uid() = traveler_user_id);

drop policy if exists "Travelers can update own bookings" on public.bookings;
create policy "Travelers can update own bookings"
  on public.bookings for update
  using (auth.uid() = traveler_user_id);

-- 5. Craft provenance QR passports
create table if not exists public.craft_passports (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  artisan_user_id uuid references auth.users(id) on delete set null,
  item_name text not null,
  artisan text not null,
  neighborhood text not null,
  certification_id text not null,
  materials text[] not null default '{}',
  hours integer not null check (hours > 0),
  tipped boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.craft_passports enable row level security;

drop policy if exists "Anyone can view craft passports" on public.craft_passports;
create policy "Anyone can view craft passports"
  on public.craft_passports for select
  using (true);

drop policy if exists "Artisans can create craft passports" on public.craft_passports;
create policy "Artisans can create craft passports"
  on public.craft_passports for insert
  with check (auth.uid() = artisan_user_id);

drop policy if exists "Artisans can update own craft passports" on public.craft_passports;
create policy "Artisans can update own craft passports"
  on public.craft_passports for update
  using (auth.uid() = artisan_user_id);

drop policy if exists "Artisans can delete own craft passports" on public.craft_passports;
create policy "Artisans can delete own craft passports"
  on public.craft_passports for delete
  using (auth.uid() = artisan_user_id);

-- Optional RPC allowing authenticated travelers to mark a craft tip safely
create or replace function public.record_craft_tip(craft_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  update public.craft_passports
  set tipped = true
  where id = craft_id;
end;
$$;

-- 6. Customer reviews & shop ratings
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  traveler_user_id uuid not null references auth.users(id) on delete cascade,
  traveler_name text not null default 'Traveler',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "Anyone can view reviews" on public.reviews;
create policy "Anyone can view reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Travelers can create reviews" on public.reviews;
create policy "Travelers can create reviews"
  on public.reviews for insert
  with check (auth.uid() = traveler_user_id);

drop policy if exists "Travelers can update own reviews" on public.reviews;
create policy "Travelers can update own reviews"
  on public.reviews for update
  using (auth.uid() = traveler_user_id or public.is_admin());

drop policy if exists "Travelers or admins can delete reviews" on public.reviews;
create policy "Travelers or admins can delete reviews"
  on public.reviews for delete
  using (auth.uid() = traveler_user_id or public.is_admin());

-- Admin RPC to approve/reject artisan applications safely
create or replace function public.admin_review_artisan(
  target_user_id uuid,
  new_status text,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if new_status not in ('approved', 'rejected', 'pending') then
    raise exception 'Invalid approval status';
  end if;
  update public.profiles
  set
    approval_status = new_status,
    rejection_reason = case when new_status = 'rejected' then reason else null end,
    approved_at = case when new_status = 'approved' then now() else approved_at end,
    updated_at = now()
  where id = target_user_id and portal = 'artisan';
end;
$$;

-- Enable Realtime broadcasts idempotently so studio toggles, reviews, and new tags update live
do $$
declare
  tbl text;
begin
  foreach tbl in array array['spots', 'bookings', 'craft_passports', 'reviews', 'profiles']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
