-- Supabase PostgreSQL schema for Titan Athletic Club (Flagship Gym Pro Demo)

create table if not exists public.gym_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  duration text not null default '1 Month',
  description text not null default '',
  image_url text not null default '',
  badge text not null default 'Popular',
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.coaches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  experience text not null default '',
  image_url text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.trial_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  goal text not null,
  trial_date text not null,
  slot text not null,
  status text not null default 'New Lead',
  created_at timestamptz not null default now()
);

create table if not exists public.gym_settings (
  id integer primary key default 1,
  promo_banner text not null,
  is_open_now boolean not null default true
);

alter table public.gym_items enable row level security;
alter table public.coaches enable row level security;
alter table public.trial_leads enable row level security;
alter table public.gym_settings enable row level security;

create policy "Public read gym items" on public.gym_items for select using (true);
create policy "Owner manage gym items" on public.gym_items for all to authenticated using (true) with check (true);

create policy "Public read coaches" on public.coaches for select using (true);
create policy "Owner manage coaches" on public.coaches for all to authenticated using (true) with check (true);

create policy "Public create trial lead" on public.trial_leads for insert with check (true);
create policy "Owner manage trial leads" on public.trial_leads for all to authenticated using (true) with check (true);

create policy "Public read gym settings" on public.gym_settings for select using (true);
create policy "Owner update gym settings" on public.gym_settings for all to authenticated using (true) with check (true);
