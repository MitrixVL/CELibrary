-- CE Library: open counts for "popular" (BIBLE.md section 4). Run once, after 002_search.sql.

-- Anyone (visitors included) may add 1 to a published resource's open_count, and nothing else:
-- visitors still have no update rights on resources. Runs as the owner, so RLS is bypassed
-- only inside this one statement.
create function public.track_open(resource_id uuid) returns void
language sql
security definer
set search_path = ''
as $$
  update public.resources
     set open_count = open_count + 1
   where id = track_open.resource_id
     and is_published;
$$;

revoke execute on function public.track_open(uuid) from public;
grant execute on function public.track_open(uuid) to anon, authenticated;

-- updated_at means "last edited": an update that changes nothing but open_count (a visitor
-- opening a resource) leaves it alone. fts is left out of the comparison because generated
-- columns are still empty in NEW when this trigger runs.
create or replace function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  ignored text[] := array['open_count', 'updated_at', 'fts'];
begin
  if (to_jsonb(new) - ignored) = (to_jsonb(old) - ignored) then
    return new;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
