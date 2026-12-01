-- Supabase/PostgreSQL 15+. Apply using the SQL editor as a database owner.
-- Every user-owned table has RLS. Neither anon nor authenticated receives a service-role key.
begin;
create extension if not exists vector with schema public;
create extension if not exists pgcrypto;
create table if not exists public.private_state (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null check(octet_length(state::text)<=300000),
 updated_at timestamptz not null default now()
);
alter table public.private_state enable row level security;
create policy own_state on public.private_state for all to authenticated using (auth.uid()=owner_id) with check(auth.uid()=owner_id);
grant select,insert,update,delete on public.private_state to authenticated;

-- Normalized relational model for a multi-user deployment. The default UI uses
-- private_state only; enabling public discovery requires a consented delivery worker.
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 chosen_handle text not null check(length(chosen_handle) between 1 and 40),
 signature jsonb not null default '{}',
 allow_discovery boolean not null default false,
 allow_letters boolean not null default false,
 adult_attested boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.life_events (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 place text not null check(length(place)<=80), approximate_year int check(approximate_year between 1950 and 2100),
 kind text not null check(kind in ('lived','visited','studied','event','worked')),
 matching_consent boolean not null default false, reveal_consent boolean not null default false
);
create table public.artifacts (
 id uuid primary key default gen_random_uuid(), external_id text unique, owner_id uuid references auth.users(id) on delete cascade,
 kind text not null check(kind in ('thought','quote','letter','memory','place','event','mystery')),
 body text not null check(length(body) between 1 and 5000), themes text[] not null default '{}',
 embedding vector, embedding_model text, approved_for_discovery boolean not null default false,
 editorial boolean not null default false, created_at timestamptz not null default now(),
 check(not editorial or owner_id is null)
);
-- Never compare model spaces. Demo vectors have 220 dimensions.
create index demo_embedding_hnsw on public.artifacts using hnsw ((embedding::vector(220)) vector_cosine_ops)
 where embedding_model='demo-220' and approved_for_discovery=true;
create table public.letters (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references auth.users(id) on delete cascade,
 title text not null check(length(title)<=100), body text not null check(length(body) between 12 and 5000),
 moderation_state text not null default 'pending' check(moderation_state in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table public.letter_deliveries (
 letter_id uuid references public.letters(id) on delete cascade,
 recipient_id uuid references auth.users(id) on delete cascade,
 reply_body text check(length(reply_body) between 12 and 5000),
 closed boolean not null default false,
 primary key(letter_id,recipient_id)
);
create table public.blocks (
 owner_id uuid references auth.users(id) on delete cascade,
 blocked_id uuid references auth.users(id) on delete cascade,
 primary key(owner_id,blocked_id), check(owner_id<>blocked_id)
);
create table public.reveal_consents (
 requester_id uuid references auth.users(id) on delete cascade,
 peer_id uuid references auth.users(id) on delete cascade,
 field_name text not null check(field_name in ('handle','broad_location','timeline')),
 consented boolean not null default false,
 primary key(requester_id,peer_id,field_name), check(requester_id<>peer_id)
);
create table public.reports (
 id uuid primary key default gen_random_uuid(), reporter_id uuid references auth.users(id) on delete set null,
 target_id text not null, reason text not null, details text not null default '',
 status text not null default 'pending', created_at timestamptz not null default now()
);
create table public.discoveries (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 artifact_id uuid references public.artifacts(id) on delete cascade,
 category text not null, evidence jsonb not null default '{}',
 evidence_level text not null check(evidence_level in ('confirmed-fields','inferred','editorial')),
 created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.life_events enable row level security;
alter table public.artifacts enable row level security;
alter table public.letters enable row level security;
alter table public.letter_deliveries enable row level security;
alter table public.blocks enable row level security;
alter table public.reveal_consents enable row level security;
alter table public.reports enable row level security;
alter table public.discoveries enable row level security;
create policy own_profile on public.profiles for all to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy own_events on public.life_events for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy own_artifacts on public.artifacts for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid() and not editorial);
create policy editorial_read on public.artifacts for select to authenticated using(editorial and approved_for_discovery);
create policy own_letters on public.letters for all to authenticated using(author_id=auth.uid()) with check(author_id=auth.uid());
-- No recipient insert/update grant: a server-side worker validates opt-in,
-- blocking, moderation and single-reply transitions. Direct writes are denied.
create policy delivery_read on public.letter_deliveries for select to authenticated using(recipient_id=auth.uid());
create policy own_blocks on public.blocks for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy own_consent on public.reveal_consents for all to authenticated using(requester_id=auth.uid()) with check(requester_id=auth.uid());
create policy own_reports_read on public.reports for select to authenticated using(reporter_id=auth.uid());
create policy own_reports_insert on public.reports for insert to authenticated with check(reporter_id=auth.uid() and status='pending');
create policy own_discoveries on public.discoveries for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());

grant select,insert,update,delete on public.profiles,public.life_events,public.artifacts,public.letters,public.blocks,public.reveal_consents,public.discoveries to authenticated;
grant select on public.letter_deliveries to authenticated;
grant select,insert on public.reports to authenticated;
-- Exact identities are NOT made accessible through a generic public-profile policy.
-- Storage is private and path-restricted if attachments are enabled later.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('thread-private','thread-private',false,2097152,array['image/jpeg','image/png']) on conflict(id) do nothing;
create policy own_storage on storage.objects for all to authenticated
 using(bucket_id='thread-private' and (storage.foldername(name))[1]=auth.uid()::text)
 with check(bucket_id='thread-private' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
