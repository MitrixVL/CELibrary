-- 004: how a course's grade is split between the pre-final (coursework during the semester) and
-- the final exam, as on the department's curriculum sheet. Only the pre-final share is stored;
-- the final is 100 minus it. Null = not known yet (the site shows nothing).
-- Run once in the SQL Editor, after 001 to 003.

alter table public.courses
  add column if not exists prefinal_weight int
    check (prefinal_weight is null or prefinal_weight between 0 and 100);
