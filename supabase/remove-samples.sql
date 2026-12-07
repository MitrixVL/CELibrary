-- Removes the sample content from seed.sql. Run in Supabase > SQL Editor once the real
-- material is in. Real resources (without the 'sample' tag) are never touched, and a sample
-- course is kept if a real resource has been added to it.

delete from public.resources where 'sample' = any (tags);

delete from public.courses c
where c.slug in (
  'programming-fundamentals', 'introduction-to-computer-engineering', 'mathematics-i',
  'object-oriented-programming', 'digital-logic-design', 'mathematics-ii',
  'data-structures', 'electronic-circuits', 'discrete-mathematics',
  'algorithms', 'computer-architecture', 'signals-and-systems',
  'operating-systems', 'database-systems', 'microprocessors',
  'computer-networks', 'software-engineering', 'embedded-systems',
  'artificial-intelligence', 'network-security', 'compiler-design',
  'machine-learning', 'distributed-systems', 'graduation-project'
)
and not exists (select 1 from public.resources r where r.course_id = c.id);

select
  (select count(*) from public.courses) as courses_left,
  (select count(*) from public.resources) as resources_left;
