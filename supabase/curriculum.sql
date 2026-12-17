-- Courses for semesters 1 to 6 (stages 1 to 3) from the department's 2025-2026 / 2026-2027
-- curriculum sheets, with the pre-final share of each grade (the final exam is the rest).
-- Run after migration 004. Safe to run again: a course that exists (same slug) keeps its
-- title, description, colour and order and only gets its weight; a missing one is added.
-- Null weight = not readable on the sheet; set it in /admin when known.
-- Semesters 7 and 8 (stage 4) are not here yet.

insert into public.courses (slug, title, stage, semester, sort_order, color, prefinal_weight)
values
  -- Semester 1 (stage 1, semester 1)
  ('engineering-professional-skills', 'Engineering Professional Skills', 1, 1, 1, 'blue', 100),
  ('academic-english', 'Academic English', 1, 1, 2, 'teal', 70),
  ('kurdology', 'Kurdology', 1, 1, 3, 'violet', 40),
  ('calculus-1', 'Calculus 1', 1, 1, 5, 'amber', 50),
  ('electrical-circuits-1', 'Electrical Circuits 1', 1, 1, 6, 'rose', 50),
  ('computer-fundamentals', 'Computer Fundamentals', 1, 1, 7, 'slate', 50),
  ('engineering-drawing', 'Engineering Drawing', 1, 1, 8, 'blue', null),
  -- Semester 2 (stage 1, semester 2)
  ('automation-workshop', 'Automation Workshop', 1, 2, 1, 'teal', 100),
  ('discrete-mathematics', 'Discrete Mathematics', 1, 2, 2, 'violet', 50),
  ('electrical-circuits-2', 'Electrical Circuits 2', 1, 2, 3, 'amber', 50),
  ('calculus-2', 'Calculus 2', 1, 2, 4, 'rose', 50),
  ('logic-design-1', 'Logic Design 1', 1, 2, 5, 'slate', 50),
  ('physical-electronics', 'Physical Electronics', 1, 2, 6, 'blue', 50),
  ('programming-concepts-and-algorithms', 'Programming Concepts and Algorithms', 1, 2, 7, 'teal', null),
  -- Semester 3 (stage 2, semester 1)
  ('electronic-circuits', 'Electronic Circuits', 2, 1, 1, 'blue', 50),
  ('logic-design-2', 'Logic Design 2', 2, 1, 2, 'teal', 50),
  ('numerical-analysis', 'Numerical Analysis', 2, 1, 3, 'violet', 50),
  ('computer-programming-1', 'Computer Programming 1', 2, 1, 4, 'amber', 50),
  ('database-systems-1', 'Database Systems 1', 2, 1, 5, 'rose', 50),
  ('engineering-analysis', 'Engineering Analysis', 2, 1, 6, 'slate', 50),
  -- Semester 4 (stage 2, semester 2)
  ('microprocessors-and-microcontrollers', 'Microprocessors and Microcontrollers', 2, 2, 1, 'blue', 50),
  ('computer-programming-2', 'Computer Programming 2', 2, 2, 2, 'teal', 50),
  ('object-oriented-programming', 'Object-Oriented Programming', 2, 2, 3, 'violet', 50),
  ('computer-networks-1', 'Computer Networks 1', 2, 2, 4, 'amber', 50),
  ('probability-and-statistics', 'Probability and Statistics', 2, 2, 5, 'rose', 50),
  ('database-systems-2', 'Database Systems 2', 2, 2, 6, 'slate', null),
  -- Semester 5 (stage 3, semester 1)
  ('computer-architecture-1', 'Computer Architecture 1', 3, 1, 1, 'blue', 50),
  ('control-engineering', 'Control Engineering', 3, 1, 2, 'teal', 50),
  ('software-engineering', 'Software Engineering', 3, 1, 3, 'violet', 50),
  ('data-structures-and-algorithms', 'Data Structures and Algorithms', 3, 1, 4, 'amber', 50),
  ('engineering-management-and-economy', 'Engineering Management and Economy', 3, 1, 5, 'rose', 50),
  ('computer-networks-2', 'Computer Networks 2', 3, 1, 6, 'slate', 50),
  -- Semester 6 (stage 3, semester 2)
  ('computer-architecture-2', 'Computer Architecture 2', 3, 2, 1, 'blue', 50),
  ('digital-signal-processing', 'Digital Signal Processing', 3, 2, 2, 'teal', 50),
  ('embedded-systems', 'Embedded Systems', 3, 2, 3, 'violet', 50),
  ('web-applications-development-1', 'Web Applications Development 1', 3, 2, 4, 'amber', 50),
  ('programmable-logic-controller-1', 'Programmable Logic Controller 1', 3, 2, 5, 'rose', 50),
  ('computer-security', 'Computer Security', 3, 2, 6, 'slate', 50)
on conflict (slug) do update
  set prefinal_weight = coalesce(excluded.prefinal_weight, public.courses.prefinal_weight);
