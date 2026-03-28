create extension if not exists pgcrypto;

create type public.order_status as enum (
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled'
);

do $$
begin
  create type public.user_role as enum ('member', 'admin');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  favorite_tags text[] default '{}'::text[],
  default_shipping_city text,
  role public.user_role not null default 'member',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.users
  add column if not exists role public.user_role not null default 'member';

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  shopify_order_id text,
  status public.order_status not null default 'pending',
  subtotal_amount numeric(10, 2) not null,
  currency_code text not null default 'USD',
  tracking_number text,
  tracking_url text,
  estimated_delivery timestamptz,
  line_items jsonb not null default '[]'::jsonb,
  shipping_address jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.wishlist (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  product_id text not null,
  product_handle text not null,
  title text not null,
  image_url text not null,
  price numeric(10, 2) not null,
  currency_code text not null default 'USD',
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, product_handle)
);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);

create index if not exists orders_user_status_idx
  on public.orders (user_id, status);

create index if not exists wishlist_user_created_idx
  on public.wishlist (user_id, created_at desc);

create index if not exists users_role_created_idx
  on public.users (role, created_at desc);

create schema if not exists private;
revoke all on schema private from public;

create or replace function private.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.users
    where id = coalesce(check_user_id, auth.uid())
      and role = 'admin'
  );
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row
execute procedure public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row
execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.users.full_name),
        avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url),
        updated_at = timezone('utc', now());

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

alter table public.users enable row level security;
alter table public.orders enable row level security;
alter table public.wishlist enable row level security;

create policy "Users can read their own profile"
on public.users
for select
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.users
for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Admins can read all users"
on public.users
for select
using ((select private.is_admin()));

create policy "Users can read their own orders"
on public.orders
for select
using (auth.uid() = user_id);

create policy "Admins can read all orders"
on public.orders
for select
using ((select private.is_admin()));

create policy "Admins can update orders"
on public.orders
for update
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Users can read their own wishlist"
on public.wishlist
for select
using (auth.uid() = user_id);

create policy "Admins can read all wishlist items"
on public.wishlist
for select
using ((select private.is_admin()));

create policy "Users can create their own wishlist items"
on public.wishlist
for insert
with check (auth.uid() = user_id);

create policy "Users can delete their own wishlist items"
on public.wishlist
for delete
using (auth.uid() = user_id);
