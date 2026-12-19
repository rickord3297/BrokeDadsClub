-- Run this in the Supabase SQL editor.

create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  price_cents integer not null check (price_cents >= 0),
  category text not null,
  art text not null,
  image text,
  image_fit text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text,
  unsubscribe_token uuid not null default gen_random_uuid(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  drip_day3_sent_at timestamptz,
  drip_day7_sent_at timestamptz
);

-- If subscribers already exists without source:
-- alter table public.subscribers add column if not exists source text;
-- alter table public.subscribers add column if not exists drip_day3_sent_at timestamptz;
-- alter table public.subscribers add column if not exists drip_day7_sent_at timestamptz;

-- Signup attribution (where the reader came from before the form):
alter table public.subscribers add column if not exists referrer text;
alter table public.subscribers add column if not exists landing_path text;
alter table public.subscribers add column if not exists utm_source text;
alter table public.subscribers add column if not exists utm_medium text;
alter table public.subscribers add column if not exists utm_campaign text;
alter table public.subscribers add column if not exists utm_content text;
alter table public.subscribers add column if not exists utm_term text;
alter table public.subscribers add column if not exists click_source text;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text unique not null,
  email text,
  amount_total integer not null default 0,
  currency text not null default 'usd',
  status text not null default 'paid',
  printify_order_id text,
  printify_status text,
  created_at timestamptz not null default now()
);

-- One row per cron job per Central calendar day. Inserts claim the day; duplicates skip.
create table if not exists public.cron_job_runs (
  job text not null,
  run_date date not null,
  issue_slug text,
  attempted integer not null default 0,
  sent integer not null default 0,
  failed integer not null default 0,
  status text not null default 'claimed',
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (job, run_date)
);

-- Live Amazon markdowns from the Creators API deal scanner.
create table if not exists public.scanned_deals (
  asin text primary key,
  title text not null,
  url text not null,
  merchant text not null default 'amazon',
  price text not null,
  was_price text not null,
  discount_percent integer not null check (discount_percent > 0),
  price_cents integer not null check (price_cents >= 0),
  was_price_cents integer not null check (was_price_cents >= 0),
  note text not null default '',
  image_url text,
  keyword text not null default '',
  checked_at timestamptz not null default now()
);

create index if not exists scanned_deals_discount_idx
  on public.scanned_deals (discount_percent desc, checked_at desc);

alter table public.products enable row level security;
alter table public.subscribers enable row level security;
alter table public.orders enable row level security;
alter table public.cron_job_runs enable row level security;
alter table public.scanned_deals enable row level security;

create policy "Public can read active products"
  on public.products for select
  using (active = true);

create policy "Anyone can subscribe"
  on public.subscribers for insert
  with check (true);

-- Orders are written by the Stripe webhook using the service role key.

insert into public.products (id, slug, name, description, price_cents, category, art, image, image_fit, active)
values
  ('prod_club_patch', 'club-patch', 'Castle Patch',
   'The official club crest. Navy, tan, and a castle you cannot actually afford. Iron-on or sew it to the jacket that has seen every school drop-off.',
   1200, 'Gear', 'patch', '/brand/club-patch.png', null, true),
  ('prod_stripe_patch', 'candy-stripe-patch', 'Candy-Stripe Castle Patch',
   'Same club, louder border. Teal field, copper candy-stripe merrow, puff-white letters. Sew it on the jacket the theme park never saw a dime from.',
   1200, 'Gear', 'patch', '/brand/club-patch-stripe.png', null, true),
  ('prod_club_tee', 'club-tee', 'Official Club Tee',
   'Soft cotton. Loud enough that another dad in the pickup line might nod at you. That''s the whole marketing plan.',
   2800, 'Apparel', 'tee', null, null, false),
  ('prod_block_castle_tee', 'block-castle-tee', 'Block Castle Tee',
   'Toy blocks, toy cars, pacifiers, and a pile of money you no longer have. Soft cotton, black tee, the whole dad economy on the chest.',
   2800, 'Apparel', 'tee', '/brand/block-castle-tee.png', 'contain', false),
  ('prod_club_pup_tee', 'club-pup-tee', 'Club Pup Tee',
   'Golden pup, blue wrench, grass stains implied. Soft cotton. For dads whose best coworker still has four paws.',
   2800, 'Apparel', 'tee', '/brand/club-pup-tee.jpg', 'contain', false),
  ('prod_hoodie', 'club-hoodie', 'School-Run Hoodie',
   'The one you live in from October to April. Heavy fleece, kangaroo pocket for snacks, and a wordmark that says you belong here.',
   4800, 'Apparel', 'hoodie', null, null, false),
  ('prod_cap', 'dad-cap', 'Low-Profile Dad Cap',
   'Covers a haircut you keep meaning to get. Unstructured crown. Adjustable. No neon. No excuses.',
   2400, 'Apparel', 'cap', null, null, false),
  ('prod_mug', 'broke-mug', 'Broke Doesn''t Mean Broken Mug',
   '12 oz of whatever is keeping you vertical. Dishwasher-safe because nobody in this house is hand-washing a mug at 6:40 a.m.',
   1600, 'Home', 'mug', null, null, false),
  ('prod_stickers', 'sticker-pack', 'Laptop / Water-Bottle Pack',
   'Five weatherproof stickers. Put them on the dented bottle, the work laptop, the minivan that still has goldfish in the seats.',
   800, 'Gear', 'sticker', null, null, false)
on conflict (id) do nothing;

-- Shop only lists products with real photos.
update public.products
set active = false
where image is null;

-- "Was this useful?" votes on guides. Written by /api/guide-feedback with the service role; no public policies.
create table if not exists public.guide_feedback (
  id bigint generated always as identity primary key,
  slug text not null,
  vote text not null check (vote in ('up', 'down')),
  created_at timestamptz not null default now()
);
create index if not exists guide_feedback_slug_idx on public.guide_feedback (slug);
alter table public.guide_feedback enable row level security;
