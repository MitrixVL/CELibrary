-- CE Library: tables, security rules and PDF storage (BIBLE.md sections 4 and 9).
-- Run once in Supabase > SQL Editor on a new project. See supabase/README.md.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.courses (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique
               check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  code         text check (code is null or char_length(code) <= 30),
  title        text not null check (char_length(title) between 2 and 150),
  stage        int  not null check (stage between 1 and 4),
  semester     int  not null check (semester in (1, 2)),
  description  text not null default '' check (char_length(description) <= 2000),
  instructor   text check (instructor is null or char_length(instructor) <= 100),
  color        text not null default 'blue'
               check (color in ('blue', 'teal', 'violet', 'amber', 'rose', 'slate')),
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.resources (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid references public.courses (id) on delete restrict, -- null = General library
  type         text not null check (type in ('video', 'pdf', 'link')),
  category     text not null default 'other'
               check (category in ('book', 'lecture', 'lab', 'exam', 'tutorial', 'tool', 'other')),
  title        text not null check (char_length(title) between 2 and 200),
  description  text check (description is null or char_length(description) <= 2000),
  url          text check (url is null or (url ~* '^https?://' and char_length(url) <= 2000)),
  file_path    text check (file_path is null or char_length(file_path) <= 500),
  language     text not null default 'en' check (language in ('en', 'ku', 'ar')),
  tags         text[] not null default '{}',
  source       text check (source is null or char_length(source) <= 150),
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  open_count   int  not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  constraint resources_has_target check (url is not null or file_path is not null)
);

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

create table public.suggestions (
  id          uuid primary key default gen_random_uuid(),
  name        text check (name is null or char_length(name) <= 80),
  course_id   uuid references public.courses (id) on delete set null,
  course_text text check (course_text is null or char_length(course_text) <= 150),
  title       text not null check (char_length(title) between 3 and 150),
  url         text not null check (url ~* '^https?://' and char_length(url) <= 2000),
  note        text check (note is null or char_length(note) <= 500),
  status      text not null default 'new' check (status in ('new', 'added', 'rejected')),
  created_at  timestamptz not null default now()
);

create index courses_stage_idx       on public.courses (stage, semester, sort_order);
create index resources_course_idx    on public.resources (course_id);
create index resources_type_idx      on public.resources (type);
create index resources_created_idx   on public.resources (created_at desc);
create index suggestions_status_idx  on public.suggestions (status, created_at desc);

-- updated_at stays current on every update
create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger courses_updated_at before update on public.courses
  for each row execute function public.set_updated_at();
create trigger resources_updated_at before update on public.resources
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Who is an admin
-- ---------------------------------------------------------------------------

create function public.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security: visitors read published content and send suggestions;
-- admins do everything. Grants open the tables to the API; RLS then filters rows.
-- ---------------------------------------------------------------------------

alter table public.courses     enable row level security;
alter table public.resources   enable row level security;
alter table public.admins      enable row level security;
alter table public.suggestions enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.courses, public.resources to anon, authenticated;
grant insert, update, delete on public.courses, public.resources to authenticated;
grant select on public.admins to authenticated;
grant insert on public.suggestions to anon, authenticated;
grant select, update, delete on public.suggestions to authenticated;

-- courses
create policy "Anyone reads published courses" on public.courses
  for select to anon, authenticated
  using (is_published or public.is_admin());
create policy "Admins manage courses" on public.courses
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- resources
create policy "Anyone reads published resources" on public.resources
  for select to anon, authenticated
  using (
    (is_published and (course_id is null or exists (
      select 1 from public.courses c where c.id = course_id and c.is_published)))
    or public.is_admin()
  );
create policy "Admins manage resources" on public.resources
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- admins: a signed-in user can see their own row (that is how the site knows they are an
-- admin). Adding or removing admins is done in the SQL Editor only.
create policy "Users see their own admin row" on public.admins
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- suggestions
create policy "Anyone sends a suggestion" on public.suggestions
  for insert to anon, authenticated
  with check (status = 'new');
create policy "Admins read suggestions" on public.suggestions
  for select to authenticated
  using (public.is_admin());
create policy "Admins update suggestions" on public.suggestions
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete suggestions" on public.suggestions
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- PDF storage: a public bucket (anyone can open a file by its link), PDF only,
-- 50 MB per file. Only admins can upload, replace or delete.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pdfs', 'pdfs', true, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins list PDFs" on storage.objects
  for select to authenticated
  using (bucket_id = 'pdfs' and public.is_admin());
create policy "Admins upload PDFs" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'pdfs' and public.is_admin());
create policy "Admins replace PDFs" on storage.objects
  for update to authenticated
  using (bucket_id = 'pdfs' and public.is_admin())
  with check (bucket_id = 'pdfs' and public.is_admin());
create policy "Admins delete PDFs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'pdfs' and public.is_admin());
