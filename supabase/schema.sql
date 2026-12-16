create extension if not exists citext;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort int not null default 0
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  name_ru text,
  description_ru text,
  price int not null check (price > 0),
  old_price int check (old_price is null or old_price > price),
  category_id uuid references categories (id) on delete set null,
  sizes text[] not null default '{}',
  on_rail boolean not null default false,
  rail_image text,
  is_visible boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists product_colors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  name text not null,
  hex text not null,
  sort int not null default 0
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  color_id uuid not null references product_colors (id) on delete cascade,
  url text not null,
  thumb_url text not null,
  sort int not null default 0
);

create table if not exists stock (
  product_id uuid not null references products (id) on delete cascade,
  color_id uuid not null references product_colors (id) on delete cascade,
  size text not null,
  in_stock boolean not null default true,
  primary key (product_id, color_id, size)
);

create table if not exists regions (
  id text primary key,
  name text not null,
  delivery_fee int not null default 0 check (delivery_fee >= 0),
  sort int not null default 0
);

create sequence if not exists order_number_seq start 1001;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default ('B-' || nextval('order_number_seq')),
  order_key text not null unique,
  customer_name text not null,
  phone text not null,
  region_name text not null,
  delivery_fee int not null,
  items_total int not null,
  total int not null,
  address text not null,
  note text not null default '',
  admin_note text not null default '',
  status text not null default 'new' check (status in ('new', 'confirmed', 'shipped', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_phone_created on orders (phone, created_at);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  color_id uuid references product_colors (id) on delete set null,
  name text not null,
  color_name text not null,
  size text not null,
  price int not null,
  qty int not null check (qty between 1 and 10),
  thumb_url text,
  sort int not null default 0
);

create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  password_hash text not null
);

alter table categories enable row level security;
alter table products enable row level security;
alter table product_colors enable row level security;
alter table product_images enable row level security;
alter table stock enable row level security;
alter table regions enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table admins enable row level security;

create or replace function reset_order_number() returns void
language sql security definer set search_path = public as $$
  select setval('order_number_seq', 1001, false);
$$;

revoke execute on function reset_order_number() from public, anon, authenticated;

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

insert into categories (name, slug, sort) values
  ('Kundalik', 'kundalik', 1),
  ('Dubay', 'dubay', 2),
  ('Bayramona', 'bayramona', 3),
  ('Skidka', 'skidka', 4)
on conflict (slug) do nothing;

insert into regions (id, name, delivery_fee, sort) values
  ('r1', 'Toshkent shahri', 0, 1),
  ('r2', 'Toshkent viloyati', 25000, 2),
  ('r3', 'Andijon', 35000, 3),
  ('r4', 'Buxoro', 35000, 4),
  ('r5', 'Farg''ona', 35000, 5),
  ('r6', 'Jizzax', 35000, 6),
  ('r7', 'Xorazm', 35000, 7),
  ('r8', 'Namangan', 35000, 8),
  ('r9', 'Navoiy', 35000, 9),
  ('r10', 'Qashqadaryo', 35000, 10),
  ('r11', 'Qoraqalpog''iston Respublikasi', 35000, 11),
  ('r12', 'Samarqand', 35000, 12),
  ('r13', 'Sirdaryo', 35000, 13),
  ('r14', 'Surxondaryo', 35000, 14)
on conflict (id) do nothing;
