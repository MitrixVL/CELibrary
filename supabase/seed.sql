-- CE Library sample content (D2-02). Run once in Supabase > SQL Editor, after 001_init.sql.
-- Every resource is tagged 'sample'; every course here is listed in remove-samples.sql.
-- All links were checked to exist on 2026-12-07 and are free, legal sources.
-- Course titles are typical Computer Engineering courses, NOT the department's official list:
-- replace them with the real curriculum from the admin page.

insert into public.courses (slug, title, stage, semester, description, color, sort_order) values
  ('programming-fundamentals', 'Programming Fundamentals', 1, 1, 'Variables, control flow, functions and problem solving with code.', 'blue', 1),
  ('introduction-to-computer-engineering', 'Introduction to Computer Engineering', 1, 1, 'How computers work, from bits to programs, and what computer engineers do.', 'teal', 2),
  ('mathematics-i', 'Mathematics I', 1, 1, 'Limits, derivatives and integrals of one variable.', 'violet', 3),
  ('object-oriented-programming', 'Object-Oriented Programming', 1, 2, 'Classes, objects, inheritance and designing programs around data.', 'amber', 1),
  ('digital-logic-design', 'Digital Logic Design', 1, 2, 'Number systems, Boolean algebra, logic gates and combinational and sequential circuits.', 'rose', 2),
  ('mathematics-ii', 'Mathematics II', 1, 2, 'Integration techniques, sequences and series.', 'slate', 3),
  ('data-structures', 'Data Structures', 2, 1, 'Arrays, linked lists, stacks, queues, trees, hash tables and graphs.', 'blue', 1),
  ('electronic-circuits', 'Electronic Circuits', 2, 1, 'Circuit analysis, diodes, transistors and amplifiers.', 'teal', 2),
  ('discrete-mathematics', 'Discrete Mathematics', 2, 1, 'Logic, sets, proofs, combinatorics and graph theory.', 'violet', 3),
  ('algorithms', 'Algorithms', 2, 2, 'Sorting, searching, graph algorithms, dynamic programming and complexity.', 'amber', 1),
  ('computer-architecture', 'Computer Architecture', 2, 2, 'Instruction sets, processor design, memory hierarchy and performance.', 'rose', 2),
  ('signals-and-systems', 'Signals and Systems', 2, 2, 'Continuous and discrete signals, convolution and transforms.', 'slate', 3),
  ('operating-systems', 'Operating Systems', 3, 1, 'Processes, threads, scheduling, memory management and file systems.', 'blue', 1),
  ('database-systems', 'Database Systems', 3, 1, 'Relational design, SQL, normalisation, indexing and transactions.', 'teal', 2),
  ('microprocessors', 'Microprocessors', 3, 1, 'Microprocessor organisation, assembly programming and interfacing.', 'violet', 3),
  ('computer-networks', 'Computer Networks', 3, 2, 'Network layers, TCP/IP, routing, switching and network programming.', 'amber', 1),
  ('software-engineering', 'Software Engineering', 3, 2, 'Requirements, design, testing, version control and teamwork.', 'rose', 2),
  ('embedded-systems', 'Embedded Systems', 3, 2, 'Programming microcontrollers that sense and control hardware.', 'slate', 3),
  ('artificial-intelligence', 'Artificial Intelligence', 4, 1, 'Search, knowledge representation, reasoning and learning.', 'blue', 1),
  ('network-security', 'Network Security', 4, 1, 'Cryptography, secure protocols, attacks and defences.', 'teal', 2),
  ('compiler-design', 'Compiler Design', 4, 1, 'Lexing, parsing, semantic analysis and code generation.', 'violet', 3),
  ('machine-learning', 'Machine Learning', 4, 2, 'Supervised and unsupervised learning, neural networks and evaluation.', 'amber', 1),
  ('distributed-systems', 'Distributed Systems', 4, 2, 'Communication, consistency, replication and fault tolerance.', 'rose', 2),
  ('graduation-project', 'Graduation Project', 4, 2, 'Planning, building and presenting the final-year project.', 'slate', 3)
on conflict (slug) do nothing;

-- Resources for 10 of the courses (course_id is looked up by slug).
insert into public.resources (course_id, type, category, title, url, source, tags, sort_order)
select c.id, r.type, r.category, r.title, r.url, r.source, array['sample'], r.sort_order
from (values
  ('programming-fundamentals', 'video', 'tutorial', 'Learn Python: Full Course for Beginners', 'https://www.youtube.com/watch?v=rfscVS0vtbw', 'freeCodeCamp.org', 1),
  ('programming-fundamentals', 'pdf', 'book', 'Think Python, 2nd edition', 'https://greenteapress.com/thinkpython2/thinkpython2.pdf', 'Allen B. Downey, Green Tea Press', 2),
  ('programming-fundamentals', 'link', 'tutorial', 'The Python Tutorial', 'https://docs.python.org/3/tutorial/', 'Python Software Foundation', 3),
  ('programming-fundamentals', 'link', 'lecture', 'CS50x: Introduction to Computer Science', 'https://cs50.harvard.edu/x/', 'Harvard University', 4),
  ('introduction-to-computer-engineering', 'video', 'lecture', 'Introduction to Programming and Computer Science: Full Course', 'https://www.youtube.com/watch?v=zOjov-2OZ0E', 'freeCodeCamp.org', 1),
  ('introduction-to-computer-engineering', 'video', 'lecture', 'Harvard CS50: Full Computer Science University Course', 'https://www.youtube.com/watch?v=8mAITcNt710', 'freeCodeCamp.org', 2),
  ('digital-logic-design', 'link', 'tool', 'Falstad Circuit Simulator', 'https://www.falstad.com/circuit/', 'Paul Falstad', 1),
  ('digital-logic-design', 'link', 'tool', 'Logisim Evolution (digital logic simulator)', 'https://github.com/logisim-evolution/logisim-evolution', 'Logisim Evolution project', 2),
  ('data-structures', 'video', 'tutorial', 'Data Structures Easy to Advanced Course', 'https://www.youtube.com/watch?v=RBSGKlAvoiM', 'freeCodeCamp.org', 1),
  ('data-structures', 'pdf', 'book', 'Open Data Structures, Python edition', 'https://opendatastructures.org/ods-python.pdf', 'Pat Morin', 2),
  ('data-structures', 'link', 'book', 'Open Data Structures (all editions)', 'https://opendatastructures.org/', 'Pat Morin', 3),
  ('data-structures', 'link', 'tool', 'VisuAlgo: data structures and algorithms animated', 'https://visualgo.net/en', 'VisuAlgo', 4),
  ('algorithms', 'video', 'lecture', 'MIT 6.006 Introduction to Algorithms, Fall 2011 (playlist)', 'https://www.youtube.com/playlist?list=PLUl4u3cNGP61Oq3tWYp6V_F-5jb5L2iHb', 'MIT OpenCourseWare', 1),
  ('algorithms', 'video', 'lecture', 'Lecture 1: Algorithmic Thinking, Peak Finding', 'https://www.youtube.com/watch?v=HtSuA80QTyo', 'MIT OpenCourseWare', 2),
  ('algorithms', 'link', 'lecture', 'MIT 6.006 Introduction to Algorithms, Spring 2020 (notes and problem sets)', 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', 'MIT OpenCourseWare', 3),
  ('algorithms', 'video', 'tutorial', 'Algorithms and Data Structures Tutorial: Full Course for Beginners', 'https://www.youtube.com/watch?v=8hly31xKli0', 'freeCodeCamp.org', 4),
  ('operating-systems', 'link', 'book', 'Operating Systems: Three Easy Pieces (free book)', 'https://pages.cs.wisc.edu/~remzi/OSTEP/', 'Remzi and Andrea Arpaci-Dusseau', 1),
  ('operating-systems', 'pdf', 'book', 'Operating Systems: Three Easy Pieces, chapter 2: Introduction', 'https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf', 'Remzi and Andrea Arpaci-Dusseau', 2),
  ('database-systems', 'video', 'tutorial', 'SQL Tutorial: Full Database Course for Beginners', 'https://www.youtube.com/watch?v=HXV3zeQKqGY', 'freeCodeCamp.org', 1),
  ('database-systems', 'link', 'tutorial', 'PostgreSQL Tutorial', 'https://www.postgresql.org/docs/current/tutorial.html', 'PostgreSQL Global Development Group', 2),
  ('database-systems', 'link', 'tool', 'SQLBolt: interactive SQL lessons', 'https://sqlbolt.com/', 'SQLBolt', 3),
  ('computer-networks', 'video', 'tutorial', 'Computer Networking Course: Network Engineering', 'https://www.youtube.com/watch?v=qiQR5rTSshw', 'freeCodeCamp.org', 1),
  ('computer-networks', 'link', 'book', 'Computer Networks: A Systems Approach (free book)', 'https://book.systemsapproach.org/', 'Larry Peterson and Bruce Davie', 2),
  ('computer-networks', 'link', 'tutorial', 'Guide to Network Programming (Beej)', 'https://beej.us/guide/bgnet/', 'Brian Hall', 3),
  ('computer-networks', 'pdf', 'book', 'Guide to Network Programming (Beej), A4 PDF', 'https://beej.us/guide/bgnet/pdf/bgnet_a4_c_1.pdf', 'Brian Hall', 4),
  ('embedded-systems', 'link', 'tool', 'Arduino Documentation', 'https://docs.arduino.cc/', 'Arduino', 1),
  ('embedded-systems', 'video', 'tutorial', 'C in 100 Seconds', 'https://www.youtube.com/watch?v=U3aXWizDbQ4', 'Fireship', 2),
  ('machine-learning', 'video', 'tutorial', 'Machine Learning for Everybody: Full Course', 'https://www.youtube.com/watch?v=i_LwzRVP7bg', 'freeCodeCamp.org', 1),
  ('machine-learning', 'link', 'lecture', 'CS231n: Deep Learning for Computer Vision (course notes)', 'https://cs231n.github.io/', 'Stanford University', 2)
) as r (slug, type, category, title, url, source, sort_order)
join public.courses c on c.slug = r.slug;

-- General library: resources not tied to one course.
insert into public.resources (course_id, type, category, title, url, source, tags, sort_order) values
  (null, 'link', 'tool', 'MDN Web Docs', 'https://developer.mozilla.org/en-US/', 'Mozilla', array['sample'], 1),
  (null, 'link', 'book', 'Pro Git (free book)', 'https://git-scm.com/book/en/v2', 'Scott Chacon and Ben Straub', array['sample'], 2),
  (null, 'link', 'tutorial', 'freeCodeCamp curriculum', 'https://www.freecodecamp.org/learn', 'freeCodeCamp.org', array['sample'], 3),
  (null, 'link', 'tool', 'Learn LaTeX with Overleaf', 'https://www.overleaf.com/learn', 'Overleaf', array['sample'], 4),
  (null, 'link', 'book', 'OpenStax computer science textbooks', 'https://openstax.org/subjects/computer-science', 'OpenStax, Rice University', array['sample'], 5),
  (null, 'link', 'other', 'OWASP Top Ten web security risks', 'https://owasp.org/projects/top-ten', 'OWASP Foundation', array['sample'], 6);

-- Check the counts: 24 courses, 29 course resources, 6 general resources.
select
  (select count(*) from public.courses) as courses,
  (select count(*) from public.resources where course_id is not null) as course_resources,
  (select count(*) from public.resources where course_id is null) as general_resources;
