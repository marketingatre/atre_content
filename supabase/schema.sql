-- ATrinca Agentes — Schema
-- Rode este arquivo no SQL Editor do Supabase após criar o projeto.

-- ============================================================
-- profiles
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  handle_instagram text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- trigger: cria profile ao criar usuário
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- diagnosticos (1 por usuário)
-- ============================================================
create table if not exists public.diagnosticos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  urls jsonb default '{}'::jsonb,            -- {instagram, youtube, linkedin, tiktok}
  respostas jsonb default '{}'::jsonb,        -- 10 perguntas
  objetivo text,
  objetivo_tags text[],
  icp_sugerido text,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id)
);

alter table public.diagnosticos enable row level security;

create policy "diagnosticos_select_own" on public.diagnosticos
  for select using (auth.uid() = user_id);
create policy "diagnosticos_insert_own" on public.diagnosticos
  for insert with check (auth.uid() = user_id);
create policy "diagnosticos_update_own" on public.diagnosticos
  for update using (auth.uid() = user_id);

-- ============================================================
-- conteudos (todas as gerações de qualquer agente)
-- ============================================================
create table if not exists public.conteudos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agente text not null,                       -- ig-carrossel, yt-titulos, ...
  titulo text,                                -- resumo curto
  input text,                                 -- prompt do usuário
  output jsonb not null default '{}'::jsonb,  -- estrutura específica por agente
  status text default 'rascunho',             -- rascunho, finalizado, agendado
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists conteudos_user_idx on public.conteudos(user_id, created_at desc);
create index if not exists conteudos_agente_idx on public.conteudos(user_id, agente);

alter table public.conteudos enable row level security;

create policy "conteudos_select_own" on public.conteudos
  for select using (auth.uid() = user_id);
create policy "conteudos_insert_own" on public.conteudos
  for insert with check (auth.uid() = user_id);
create policy "conteudos_update_own" on public.conteudos
  for update using (auth.uid() = user_id);
create policy "conteudos_delete_own" on public.conteudos
  for delete using (auth.uid() = user_id);

-- ============================================================
-- métricas (placeholder MVP)
-- ============================================================
create table if not exists public.metricas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  rede text not null,                         -- instagram, youtube, linkedin, tiktok
  seguidores int default 0,
  engajamento numeric default 0,              -- %
  alcance int default 0,
  posts_mes int default 0,
  atualizado_em timestamptz default now()
);

create index if not exists metricas_user_idx on public.metricas(user_id);

alter table public.metricas enable row level security;
create policy "metricas_select_own" on public.metricas for select using (auth.uid() = user_id);
create policy "metricas_insert_own" on public.metricas for insert with check (auth.uid() = user_id);
create policy "metricas_update_own" on public.metricas for update using (auth.uid() = user_id);
