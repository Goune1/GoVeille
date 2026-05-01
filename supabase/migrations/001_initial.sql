-- Utilisateurs (extension de auth.users)
create table public.profiles (
  id uuid references auth.users(id) primary key,
  email text not null,
  telegram_chat_id text,
  notify_email boolean default true,
  notify_telegram boolean default false,
  digest_frequency text default 'daily',
  digest_hour integer default 8,
  created_at timestamptz default now()
);

-- Sources de veille
create table public.sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  url text not null,
  type text not null,
  keywords text[] not null default '{}',
  active boolean default true,
  last_fetched_at timestamptz,
  created_at timestamptz default now()
);

-- Articles déjà vus (anti-doublons)
create table public.seen_articles (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.sources(id) on delete cascade,
  url_hash text not null,
  title text,
  seen_at timestamptz default now(),
  unique(source_id, url_hash)
);

-- Digests envoyés (historique)
create table public.digests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  content text not null,
  articles_count integer default 0,
  sent_via text[] default '{}',
  sent_at timestamptz default now()
);

-- Tokens de connexion Telegram (5 min TTL)
create table public.connection_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- Activer RLS sur toutes les tables
alter table public.profiles enable row level security;
alter table public.sources enable row level security;
alter table public.seen_articles enable row level security;
alter table public.digests enable row level security;
alter table public.connection_tokens enable row level security;

-- Politiques RLS
create policy "Users can manage their own profile"
  on public.profiles for all
  using (auth.uid() = id);

create policy "Users can manage their own sources"
  on public.sources for all
  using (auth.uid() = user_id);

create policy "Users can view their own seen articles"
  on public.seen_articles for select
  using (
    exists (
      select 1 from public.sources
      where sources.id = seen_articles.source_id
        and sources.user_id = auth.uid()
    )
  );

create policy "Users can view their own digests"
  on public.digests for select
  using (auth.uid() = user_id);

create policy "Users can manage their own connection tokens"
  on public.connection_tokens for all
  using (auth.uid() = user_id);

-- Trigger : créer un profil automatiquement à l'inscription
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
