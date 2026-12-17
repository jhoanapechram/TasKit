-- Taskit: esquema de base de datos (fase 1)
-- Pega esto en Supabase > SQL Editor y ejecútalo una vez.

create table if not exists public.areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  color text not null default '#6366f1',
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  area_id uuid not null references public.areas(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  notes text,
  due_date date,
  priority smallint not null default 1 check (priority between 0 and 2), -- 0 baja, 1 media, 2 alta
  done boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_area_idx on public.tasks (user_id, area_id);
create index if not exists areas_user_idx on public.areas (user_id);

-- Cada persona solo ve y modifica sus propias áreas y tareas
alter table public.areas enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "areas propias" on public.areas;
create policy "areas propias" on public.areas
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "tareas propias" on public.tasks;
create policy "tareas propias" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.areas a where a.id = area_id and a.user_id = (select auth.uid()))
  );

-- ---------------------------------------------------------------
-- v2 (rediseño): tipos de actividad, hora y actividades sin área.
-- Ejecuta este bloque si ya habías creado las tablas antes.
-- ---------------------------------------------------------------
alter table public.tasks add column if not exists kind text not null default 'task'
  check (kind in ('task', 'deadline', 'event', 'reminder'));
alter table public.tasks add column if not exists due_time text;
alter table public.tasks alter column area_id drop not null;

drop policy if exists "tareas propias" on public.tasks;
create policy "tareas propias" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (area_id is null or exists (select 1 from public.areas a where a.id = area_id and a.user_id = (select auth.uid())))
  );
