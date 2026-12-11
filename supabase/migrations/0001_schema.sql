-- Tezard.OS store: full database schema
-- Run once in Supabase: Dashboard › SQL Editor › New query › paste this file › Run.
-- Money is stored as whole tögrög (integer). Bilingual text uses _mn / _en columns.

create extension if not exists pgcrypto;

-- ───────────────────────── People ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, lower(new.email))
  on conflict (id) do nothing;
  -- attach earlier guest orders made with the same email
  update public.orders set user_id = new.id
   where user_id is null and lower(email) = lower(new.email);
  return new;
end $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ───────────────────────── Catalog ─────────────────────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_mn text not null,
  name_en text not null,
  position int not null default 0
);

create table public.themes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_mn text not null,
  name_en text not null
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_mn text not null,
  title_en text not null,
  summary_mn text not null default '',
  summary_en text not null default '',
  description_mn text not null default '',
  description_en text not null default '',
  included_mn text[] not null default '{}',
  included_en text[] not null default '{}',
  price_mnt int not null check (price_mnt >= 0),
  compare_at_mnt int check (compare_at_mnt is null or compare_at_mnt > 0),
  category_id uuid references public.categories(id) on delete set null,
  age_min int,
  age_max int,
  page_count int,
  paper_size text not null default 'A4',
  is_bestseller boolean not null default false,
  is_free_sample boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title_mn text,
  seo_title_en text,
  seo_desc_mn text,
  seo_desc_en text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (status, published_at desc);

create table public.product_themes (
  product_id uuid not null references public.products(id) on delete cascade,
  theme_id uuid not null references public.themes(id) on delete cascade,
  primary key (product_id, theme_id)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  path text not null,               -- path in the public 'product-media' bucket, or /seed/... for demo images
  kind text not null default 'gallery' check (kind in ('gallery','inside','og')),
  alt_mn text not null default '',
  alt_en text not null default '',
  width int,
  height int,
  position int not null default 0
);
create index on public.product_images (product_id, kind, position);

create table public.product_files (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,       -- path in the PRIVATE 'product-files' bucket
  file_name text not null,
  size_bytes bigint,
  version int not null default 1,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid,                    -- set below once orders exists
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','hidden')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Sales ─────────────────────────
create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_mn text not null,
  title_en text not null,
  description_mn text not null default '',
  description_en text not null default '',
  rule text not null check (rule in ('buy_x_pay_y','fixed_price')),
  buy_qty int,
  pay_qty int,
  price_mnt int,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (rule <> 'buy_x_pay_y' or (buy_qty > pay_qty and pay_qty > 0)),
  check (rule <> 'fixed_price' or price_mnt > 0)
);

create table public.bundle_items (
  bundle_id uuid not null references public.bundles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  primary key (bundle_id, product_id)
);

create table public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  kind text not null check (kind in ('percent','fixed')),
  value int not null check (value > 0),
  min_subtotal_mnt int not null default 0,
  max_uses int,
  used_count int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create sequence public.order_no_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique default ('TZ-' || nextval('public.order_no_seq')),
  email text not null,
  phone text not null,
  user_id uuid references auth.users(id) on delete set null,
  locale text not null default 'mn' check (locale in ('mn','en')),
  subtotal_mnt int not null,
  discount_mnt int not null default 0,
  total_mnt int not null,
  discount_code_id uuid references public.discount_codes(id),
  payment_method text not null check (payment_method in ('qpay','bank_transfer','free','stripe','paypal')),
  status text not null default 'pending'
    check (status in ('pending','awaiting_transfer','paid','expired','held','refunded','cancelled')),
  access_token_hash text not null,  -- hash of the secret in the buyer's checkout link
  email_token_hash text,            -- hash of the secret in the emailed download link (rotated on resend)
  utm_source text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.orders (status, created_at desc);
create index on public.orders (lower(email));

alter table public.reviews
  add constraint reviews_order_fk foreign key (order_id) references public.orders(id) on delete set null;
create unique index reviews_one_per_order_product on public.reviews (order_id, product_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  title_snapshot text not null,
  unit_price_mnt int not null,
  line_total_mnt int not null,
  bundle_id uuid references public.bundles(id) on delete set null
);
create index on public.order_items (order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  provider_ref text,                -- QPay invoice_id
  amount_mnt int not null,
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  confirmed_by text,                -- 'auto' or the admin's email
  checkout_data jsonb,              -- QR image + bank deep links to show the buyer
  raw jsonb,                        -- provider response, admin only
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.payments (order_id);
create unique index payments_provider_ref on public.payments (provider, provider_ref) where provider_ref is not null;

-- ───────────────────────── Delivery ─────────────────────────
create table public.download_grants (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  product_file_id uuid not null references public.product_files(id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  max_downloads int not null default 5,
  download_count int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.download_grants (order_item_id);

create table public.download_events (
  id bigint generated always as identity primary key,
  grant_id uuid references public.download_grants(id) on delete set null,
  product_file_id uuid references public.product_files(id) on delete set null,
  user_id uuid,
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);

create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count int not null
);

-- ───────────────────────── Marketing & settings ─────────────────────────
create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  locale text not null default 'mn',
  source text not null default 'free_sample',
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Functions used by the server ─────────────────────────

-- Fixed-window rate limiter. Returns true when the call is allowed.
create or replace function public.rate_limit_hit(p_key text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_count int;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    count = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning count into v_count;
  return v_count <= p_limit;
end $$;

-- Marks an order paid exactly once and creates its download grants.
-- Returns true only for the call that actually changed the status.
create or replace function public.mark_order_paid(p_order_id uuid, p_amount int)
returns text language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if v_order.status = 'paid' then return 'already_paid'; end if;
  if v_order.status not in ('pending','awaiting_transfer','held','expired') then return 'invalid_status'; end if;
  if p_amount is not null and p_amount <> v_order.total_mnt then
    update public.orders set status = 'held' where id = p_order_id;
    return 'held';
  end if;

  update public.orders set status = 'paid', paid_at = now() where id = p_order_id;

  insert into public.download_grants (order_item_id, product_file_id)
  select oi.id, pf.id
    from public.order_items oi
    join public.product_files pf on pf.product_id = oi.product_id
   where oi.order_id = p_order_id;

  if v_order.discount_code_id is not null then
    update public.discount_codes set used_count = used_count + 1 where id = v_order.discount_code_id;
  end if;
  return 'paid';
end $$;

-- Creates fresh 24h / 5-download grants for a paid order (resend link, My Downloads).
create or replace function public.refresh_order_grants(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.download_grants (order_item_id, product_file_id)
  select oi.id, pf.id
    from public.order_items oi
    join public.orders o on o.id = oi.order_id and o.status = 'paid'
    join public.product_files pf on pf.product_id = oi.product_id
   where oi.order_id = p_order_id;
end $$;

-- Atomically spends one download from a grant. Returns the file path, or null.
create or replace function public.use_download_grant(p_grant_id uuid)
returns table (storage_path text, file_name text, product_file_id uuid)
language plpgsql security definer set search_path = public as $$
begin
  return query
  update public.download_grants g
     set download_count = g.download_count + 1
    from public.product_files pf
   where g.id = p_grant_id
     and pf.id = g.product_file_id
     and g.expires_at > now()
     and g.download_count < g.max_downloads
  returning pf.storage_path, pf.file_name, pf.id;
end $$;

-- Daily revenue for the admin dashboard (Ulaanbaatar time).
create or replace function public.sales_by_day(p_days int default 30)
returns table (day date, orders bigint, revenue bigint)
language sql stable security definer set search_path = public as $$
  select d::date as day,
         count(o.id) as orders,
         coalesce(sum(o.total_mnt), 0) as revenue
    from generate_series((now() at time zone 'Asia/Ulaanbaatar')::date - (p_days - 1),
                         (now() at time zone 'Asia/Ulaanbaatar')::date, interval '1 day') d
    left join public.orders o
      on o.status = 'paid' and (o.paid_at at time zone 'Asia/Ulaanbaatar')::date = d::date
   group by d order by d;
$$;

create or replace function public.top_products(p_days int default 30)
returns table (product_id uuid, title text, sold bigint, revenue bigint)
language sql stable security definer set search_path = public as $$
  select oi.product_id, max(oi.title_snapshot), count(*), sum(oi.line_total_mnt)
    from public.order_items oi join public.orders o on o.id = oi.order_id
   where o.status = 'paid' and o.paid_at > now() - make_interval(days => p_days)
   group by oi.product_id order by count(*) desc limit 10;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.themes enable row level security;
alter table public.products enable row level security;
alter table public.product_themes enable row level security;
alter table public.product_images enable row level security;
alter table public.product_files enable row level security;
alter table public.reviews enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.discount_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.download_grants enable row level security;
alter table public.download_events enable row level security;
alter table public.rate_limits enable row level security;
alter table public.subscribers enable row level security;
alter table public.store_settings enable row level security;

-- Public catalog: anyone can read what is published
create policy "read categories" on public.categories for select using (true);
create policy "read themes" on public.themes for select using (true);
create policy "read published products" on public.products for select using (status = 'published' or public.is_admin());
create policy "read product themes" on public.product_themes for select using (true);
create policy "read product images" on public.product_images for select using (true);
create policy "read approved reviews" on public.reviews for select using (status = 'approved' or public.is_admin());
create policy "read active bundles" on public.bundles for select using (active or public.is_admin());
create policy "read bundle items" on public.bundle_items for select using (true);
create policy "read public settings" on public.store_settings for select using (key like 'public.%' or public.is_admin());

-- Buyers: their own profile and orders (matched by account or verified email)
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own orders" on public.orders for select using (
  user_id = auth.uid() or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) or public.is_admin());
create policy "own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and
    (o.user_id = auth.uid() or lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', ''))))
  or public.is_admin());

-- Admin: full access. (The server uses the service-role key for checkout, which bypasses RLS.)
do $$ declare t text; begin
  foreach t in array array['profiles','categories','themes','products','product_themes','product_images',
    'product_files','reviews','bundles','bundle_items','discount_codes','orders','order_items','payments',
    'download_grants','download_events','subscribers','store_settings']
  loop
    execute format('create policy "admin all %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
-- product_files, payments, download_grants, download_events, rate_limits, discount_codes, subscribers:
-- no public policies at all, so visitors and buyers can never read them.

-- ───────────────────────── Storage buckets ─────────────────────────
insert into storage.buckets (id, name, public) values ('product-media', 'product-media', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit) values ('product-files', 'product-files', false, 524288000)
  on conflict (id) do nothing;

create policy "admin writes media" on storage.objects for all
  using (bucket_id = 'product-media' and public.is_admin())
  with check (bucket_id = 'product-media' and public.is_admin());
create policy "admin manages files" on storage.objects for all
  using (bucket_id = 'product-files' and public.is_admin())
  with check (bucket_id = 'product-files' and public.is_admin());
