-- ===== Autenticação (Better Auth) =====
create table "user" (
  id text primary key, name text not null, email text not null unique,
  "emailVerified" boolean not null default false, image text,
  role text not null default 'membro' check (role in ('membro','treinador','admin')),
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create table "session" (
  id text primary key, "expiresAt" timestamptz not null, token text not null unique,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
  "ipAddress" text, "userAgent" text, "userId" text not null references "user"(id) on delete cascade);
create index on "session"("userId");
create table "account" (
  id text primary key, "accountId" text not null, "providerId" text not null,
  "userId" text not null references "user"(id) on delete cascade,
  "accessToken" text, "refreshToken" text, "idToken" text,
  "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, scope text, password text,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create index on "account"("userId");
create table "verification" (
  id text primary key, identifier text not null, value text not null, "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now());
create index on "verification"(identifier);
create table "rateLimit" (id text primary key, key text not null unique, count integer not null, "lastRequest" bigint not null);

-- limites da aplicação (por conta, IA, uploads)
create table limites (chave text primary key, inicio timestamptz not null, total integer not null);

-- ===== Ficheiros privados (recodificados no servidor) =====
create table media (
  id uuid primary key default gen_random_uuid(),
  owner_id text references "user"(id) on delete cascade,
  kind text not null check (kind in ('avatar','refeicao','comprovativo','produto','conteudo')),
  mime text not null check (mime in ('image/webp','application/pdf')),
  bytes bytea not null check (octet_length(bytes) <= 5242880),
  created_at timestamptz not null default now());
create index on media(owner_id);

-- ===== Membro =====
create table profiles (
  user_id text primary key references "user"(id) on delete cascade,
  birth_date date not null, sex text check (sex in ('f','m')),
  height_cm numeric(5,1) not null check (height_cm between 100 and 250),
  start_weight_kg numeric(5,1) not null check (start_weight_kg between 30 and 350),
  target_weight_kg numeric(5,1) not null check (target_weight_kg between 30 and 350),
  goal text not null check (goal in ('ganhar_massa','perder_gordura','manter_peso','condicao_geral')),
  activity text not null check (activity in ('sedentario','leve','moderado','alto','muito_alto')),
  experience text not null check (experience in ('iniciante','intermedio','avancado')),
  timezone text not null default 'Africa/Luanda', phone text,
  kcal_target integer check (kcal_target between 1000 and 6000),
  protein_target integer check (protein_target between 20 and 400),
  carbs_target integer check (carbs_target between 0 and 900),
  fat_target integer check (fat_target between 10 and 300),
  targets_custom boolean not null default false,
  photo_id uuid references media(id) on delete set null,
  share_progress boolean not null default false,
  reminders boolean not null default true,
  health_consent_at timestamptz not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table goal_history (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  goal text not null, target_weight_kg numeric(5,1) not null, kcal_target integer, protein_target integer,
  created_at timestamptz not null default now());
create index on goal_history(user_id, created_at desc);
create table weights (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  day date not null, kg numeric(5,1) not null check (kg between 30 and 350), note text,
  created_at timestamptz not null default now(), unique (user_id, day));
create table measurements (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  day date not null, waist_cm numeric(5,1), hip_cm numeric(5,1), chest_cm numeric(5,1), arm_cm numeric(5,1), thigh_cm numeric(5,1),
  body_fat_pct numeric(4,1) check (body_fat_pct between 2 and 70),
  created_at timestamptz not null default now(), unique (user_id, day),
  check (coalesce(waist_cm,hip_cm,chest_cm,arm_cm,thigh_cm,body_fat_pct) is not null));
create table workouts (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  day date not null, kind text not null, minutes integer not null check (minutes between 1 and 600), note text,
  created_at timestamptz not null default now());
create index on workouts(user_id, day desc);

-- ===== Desafios =====
create table challenges (
  id uuid primary key default gen_random_uuid(), title text not null, description text not null,
  instructions text not null, criteria text not null,
  category text not null check (category in ('atividade','forca','cardio','hidratacao','nutricao','recuperacao','habitos')),
  difficulty text not null check (difficulty in ('facil','medio','dificil')),
  minutes integer not null check (minutes between 1 and 240), active boolean not null default true,
  created_at timestamptz not null default now());
create table challenge_schedule (
  id uuid primary key default gen_random_uuid(), day date not null,
  challenge_id uuid not null references challenges(id) on delete cascade,
  user_id text references "user"(id) on delete cascade, created_at timestamptz not null default now());
create unique index on challenge_schedule(day) where user_id is null;
create unique index on challenge_schedule(day, user_id) where user_id is not null;
-- Um registo por membro e dia. "mandatory" é calculado pela base: segunda a sexta.
create table member_challenges (
  user_id text not null references "user"(id) on delete cascade, day date not null,
  challenge_id uuid not null references challenges(id) on delete restrict,
  mandatory boolean not null generated always as (extract(isodow from day) < 6) stored,
  completed_at timestamptz, primary key (user_id, day));

-- ===== Nutrição =====
create table foods (
  id uuid primary key default gen_random_uuid(), fdc_id integer unique, name text not null, name_en text,
  kcal numeric(7,2) not null check (kcal between 0 and 1000), protein numeric(6,2) not null check (protein between 0 and 100),
  carbs numeric(6,2) not null check (carbs between 0 and 100), fat numeric(6,2) not null check (fat between 0 and 100),
  fiber numeric(6,2), micros jsonb not null default '{}',
  source text not null check (source in ('usda','membro','ginasio')),
  owner_id text references "user"(id) on delete cascade, curated boolean not null default false,
  search text not null, created_at timestamptz not null default now(),
  check (source <> 'membro' or owner_id is not null));
create index on foods(owner_id);
create index foods_search on foods using gin (to_tsvector('simple', search));
create table meals (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  day date not null, type text not null check (type in ('pequeno_almoco','almoco','jantar','lanche','outra')),
  photo_id uuid references media(id) on delete set null, created_at timestamptz not null default now());
create index on meals(user_id, day);
-- valores por 100 g copiados no momento do registo: o histórico não muda se a base mudar
create table meal_items (
  id uuid primary key default gen_random_uuid(), meal_id uuid not null references meals(id) on delete cascade,
  food_id uuid references foods(id) on delete set null, name text not null,
  grams numeric(7,1) not null check (grams > 0 and grams <= 5000),
  kcal numeric(7,2) not null, protein numeric(6,2) not null, carbs numeric(6,2) not null, fat numeric(6,2) not null,
  fiber numeric(6,2), micros jsonb not null default '{}', source text not null,
  ai_estimated boolean not null default false);
create index on meal_items(meal_id);

-- ===== Loja =====
create table categories (id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, sort integer not null default 0);
create table products (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, description text not null default '',
  price_kz integer not null check (price_kz > 0), stock integer not null default 0 check (stock >= 0),
  category_id uuid references categories(id) on delete set null, active boolean not null default false,
  featured boolean not null default false, sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table product_images (product_id uuid not null references products(id) on delete cascade, media_id uuid not null references media(id) on delete cascade, sort integer not null default 0, primary key (product_id, media_id));
create table carts (id uuid primary key default gen_random_uuid(), user_id text unique references "user"(id) on delete cascade, updated_at timestamptz not null default now());
create table cart_items (cart_id uuid not null references carts(id) on delete cascade, product_id uuid not null references products(id) on delete cascade, qty integer not null check (qty between 1 and 20), primary key (cart_id, product_id));
create table orders (
  id uuid primary key default gen_random_uuid(), number integer generated always as identity (start 1001) unique,
  user_id text references "user"(id) on delete set null,
  status text not null default 'aguarda_pagamento' check (status in ('aguarda_pagamento','em_validacao','pago','pronto','entregue','cancelado')),
  payment_method text not null check (payment_method in ('transferencia','tpa','referencia')),
  total_kz integer not null check (total_kz > 0), pickup_unit text not null check (pickup_unit in ('huambo','caala')),
  phone text not null, note text, proof_id uuid references media(id) on delete set null,
  gateway_ref text unique, gateway_expires timestamptz, idempotency_key uuid not null,
  paid_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key));
create index on orders(status, created_at desc);
create table order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null, name text not null, price_kz integer not null, qty integer not null check (qty > 0));
create index on order_items(order_id);
create table payment_events (provider text not null, event_id text not null, order_id uuid references orders(id) on delete set null, amount_kz integer, received_at timestamptz not null default now(), primary key (provider, event_id));

-- ===== Adesões =====
create table plans (
  id uuid primary key default gen_random_uuid(), name text not null, description text not null default '',
  price_kz integer not null check (price_kz > 0), months integer not null check (months between 1 and 24),
  saving text, family_discount boolean not null default false, featured boolean not null default false,
  active boolean not null default true, sort integer not null default 0);
create table memberships (
  id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade,
  plan_id uuid references plans(id) on delete set null, plan_name text not null, months integer not null,
  price_kz integer not null, fee_kz integer not null default 0,
  status text not null default 'pendente' check (status in ('pendente','em_validacao','ativa','cancelada')),
  payment_method text not null check (payment_method in ('transferencia','tpa')),
  proof_id uuid references media(id) on delete set null, starts_on date, ends_on date,
  created_at timestamptz not null default now(), check (status <> 'ativa' or (starts_on is not null and ends_on > starts_on)));
create unique index uma_adesao_aberta on memberships(user_id) where status in ('pendente','em_validacao');

-- ===== Conteúdo e operação =====
create table services (id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, summary text not null, description text not null, image text not null, sort integer not null default 0, active boolean not null default true);
create table settings (key text primary key, value text not null, updated_at timestamptz not null default now());
create table faqs (id uuid primary key default gen_random_uuid(), question text not null, answer text not null, sort integer not null default 0);
create table contact_messages (id uuid primary key default gen_random_uuid(), name text not null, contact text not null, message text not null, handled boolean not null default false, created_at timestamptz not null default now());
create table notifications (id uuid primary key default gen_random_uuid(), user_id text not null references "user"(id) on delete cascade, title text not null, body text not null, href text, dedupe text, read_at timestamptz, created_at timestamptz not null default now(), unique (user_id, dedupe));
create table audit_log (id uuid primary key default gen_random_uuid(), actor_id text references "user"(id) on delete set null, action text not null, entity text not null, entity_id text, detail jsonb not null default '{}', at timestamptz not null default now());
create index on audit_log(at desc);

-- Defesa em profundidade: no Supabase, a API pública (anon/authenticated) não lê nem escreve nada.
-- A aplicação liga-se como dona das tabelas, só a partir do servidor.
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
  if exists (select from pg_roles where rolname='anon') then
    revoke all on all tables in schema public from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
    alter default privileges in schema public revoke all on tables from anon, authenticated;
  end if;
end $$;
