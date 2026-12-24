-- The Clarity Page (24 Dec 2026): a page of facts that people agree to, point by point.
-- The words of the points are never in the database, only a fingerprint (sha-256) of the wording each person agreed to.
-- Only the ricktew-clarity function reads or writes these tables. Marks are only ever added, never changed.
create table if not exists public.clarity_pages (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  people jsonb not null,            -- [{"k":"a","label":"First name","side":"buyer","word":"buyer"}], in the order they are shown
  sides jsonb not null,             -- {"buyer":{"salt":"..","hash":".."}}, a sign word for each person, PBKDF2
  owner_side text not null,         -- the side that writes the points and answers questions
  for_both boolean not null default false, -- true once a side has said in writing that one person signs for both
  locked_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.clarity_marks (
  id bigint generated always as identity primary key,
  page_id text not null references public.clarity_pages(id),
  point text not null check (point ~ '^([0-9]{1,3}|new)$'),
  point_hash text check (point_hash ~ '^[0-9a-f]{64}$'),
  person text not null,
  signed_by text not null,
  kind text not null check (kind in ('agree','question','change','answer','suggest')),
  re bigint references public.clarity_marks(id), -- an answer names the question, change or suggestion it answers
  body text check (char_length(body) <= 2000),
  typed_name text check (char_length(typed_name) <= 100),
  created_at timestamptz not null default now(),
  check (kind <> 'agree' or (point_hash is not null and typed_name is not null and point <> 'new')),
  check (kind = 'agree' or body is not null),
  check ((kind = 'answer') = (re is not null))
);
create index if not exists clarity_marks_page on public.clarity_marks (page_id, id);
create table if not exists public.clarity_tries (
  id bigint generated always as identity primary key,
  page_id text not null references public.clarity_pages(id),
  created_at timestamptz not null default now()
);
create index if not exists clarity_tries_page on public.clarity_tries (page_id, created_at);

alter table public.clarity_pages enable row level security;
alter table public.clarity_marks enable row level security;
alter table public.clarity_tries enable row level security;
revoke all on public.clarity_pages, public.clarity_marks, public.clarity_tries from anon, authenticated;
-- a mark is a signature: the function may add one and read them, nothing may change or remove one
revoke update, delete, truncate on public.clarity_marks from service_role;
