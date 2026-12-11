-- CE Library: full-text search (BIBLE.md section 4, Search). Run once, after 001_init.sql.
-- Uses the 'simple' text config: words are only lower-cased, never stemmed, so Kurdish and
-- Arabic words match as well as English ones.
-- Written without empty-string literals so it can also be run as one line in the SQL Editor.

-- ---------------------------------------------------------------------------
-- What gets searched. Title words weigh most (A), then course codes and tags (B),
-- then descriptions and sources (C). These are immutable so they can feed generated columns.
-- ---------------------------------------------------------------------------

create function public.course_fts(title text, code text, description text) returns tsvector
language sql
immutable
set search_path = pg_catalog
as $$
  select setweight(to_tsvector('simple'::regconfig, title), 'A')
      || setweight(to_tsvector('simple'::regconfig, coalesce(code, ' ')), 'B')
      || setweight(to_tsvector('simple'::regconfig, coalesce(description, ' ')), 'C');
$$;

create function public.resource_fts(title text, description text, source text, tags text[])
returns tsvector
language sql
immutable
set search_path = pg_catalog
as $$
  select setweight(to_tsvector('simple'::regconfig, title), 'A')
      || setweight(to_tsvector('simple'::regconfig, coalesce(array_to_string(tags, ' '), ' ')), 'B')
      || setweight(to_tsvector('simple'::regconfig,
           coalesce(description, ' ') || ' ' || coalesce(source, ' ')), 'C');
$$;

alter table public.courses
  add column fts tsvector generated always as (public.course_fts(title, code, description)) stored;
alter table public.resources
  add column fts tsvector generated always as
    (public.resource_fts(title, description, source, tags)) stored;

create index courses_fts_idx   on public.courses   using gin (fts);
create index resources_fts_idx on public.resources using gin (fts);

-- ---------------------------------------------------------------------------
-- What a student typed -> a prefix query: "linked lis" -> 'linked':* & 'lis':*
-- One-letter words match only themselves ("c++" finds C, not every word starting with c).
-- The words are split the same way the documents are, so punctuation never breaks the query.
-- Null when nothing searchable is left.
-- ---------------------------------------------------------------------------

create or replace function public.prefix_tsquery(q text) returns tsquery
language sql
immutable
set search_path = pg_catalog
as $$
  select string_agg(
           quote_literal(t.lexeme) || case when length(t.lexeme) > 1 then ':*' else ' ' end,
           ' & ')::tsquery
  from unnest(to_tsvector('simple'::regconfig, replace(left(q, 200), chr(92), ' '))) as t;
$$;

-- ---------------------------------------------------------------------------
-- search_library: best matches first, published rows only. Returns ids; the site then reads
-- the rows themselves, so a course or resource always looks the same wherever it appears.
-- Runs with the caller's rights, so Row Level Security still applies.
-- ---------------------------------------------------------------------------

create function public.search_library(
  q               text,
  max             int  default 30,
  stage_filter    int  default null,
  type_filter     text default null,
  category_filter text default null
)
returns table (kind text, id uuid, rank real)
language sql
stable
set search_path = pg_catalog
as $$
  with query as (select public.prefix_tsquery(q) as tq)
  (
    select 'course'::text, c.id, ts_rank(c.fts, query.tq)
    from public.courses c, query
    where query.tq is not null
      and c.fts @@ query.tq
      and c.is_published
      and (stage_filter is null or c.stage = stage_filter)
    order by 3 desc, c.title
    limit least(greatest(search_library.max, 1), 100)
  )
  union all
  (
    select 'resource'::text, r.id, ts_rank(r.fts, query.tq)
    from public.resources r
    left join public.courses c on c.id = r.course_id
    cross join query
    where query.tq is not null
      and r.fts @@ query.tq
      and r.is_published
      and (c.id is null or c.is_published)
      and (stage_filter is null or c.stage = stage_filter)
      and (type_filter is null or r.type = type_filter)
      and (category_filter is null or r.category = category_filter)
    order by 3 desc, r.created_at desc
    limit least(greatest(search_library.max, 1), 100)
  );
$$;

revoke execute on function public.search_library(text, int, int, text, text) from public;
grant execute on function public.search_library(text, int, int, text, text) to anon, authenticated;
