// Fake data so the UI can be built before Supabase is connected (D2-03 switches to real data).
// Videos reuse two real freeCodeCamp videos so the player can be tested; PDFs use a public dummy file.
import type { Category, Course, Lang, Resource, ResourceType, Stage } from '../types';

const DEMO_PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
const DEMO_VIDEOS = [
  'https://www.youtube.com/watch?v=rfscVS0vtbw',
  'https://www.youtube.com/watch?v=8mAITcNt710',
];

type CourseSeed = [slug: string, title: string, stage: Stage, semester: 1 | 2, color: string];

const COURSE_SEEDS: CourseSeed[] = [
  ['programming-fundamentals', 'Programming Fundamentals', 1, 1, 'blue'],
  ['digital-logic-design', 'Digital Logic Design', 1, 2, 'teal'],
  ['data-structures', 'Data Structures', 2, 1, 'violet'],
  ['computer-architecture', 'Computer Architecture', 2, 2, 'amber'],
  ['operating-systems', 'Operating Systems', 3, 1, 'rose'],
  ['microprocessors', 'Microprocessors', 3, 2, 'slate'],
  ['computer-networks', 'Computer Networks', 4, 1, 'blue'],
  ['software-engineering', 'Software Engineering', 4, 2, 'teal'],
];

type ResourceSeed = [
  type: ResourceType,
  category: Category,
  title: string,
  url: string,
  lang: Lang,
];

function seedsFor(title: string, i: number): ResourceSeed[] {
  const seeds: ResourceSeed[] = [
    ['video', 'lecture', `${title}: Lecture 1 (sample)`, DEMO_VIDEOS[i % 2], 'en'],
    ['pdf', 'book', `${title}: Textbook (sample)`, DEMO_PDF, 'en'],
    ['pdf', 'exam', `${title}: Final exam 2024 (sample)`, DEMO_PDF, 'ku'],
  ];
  if (i % 2 === 0)
    seeds.push([
      'link',
      'tutorial',
      `${title}: Online tutorial (sample)`,
      'https://ocw.mit.edu/',
      'en',
    ]);
  else seeds.push(['pdf', 'lab', `${title}: Lab sheet 1 (sample)`, DEMO_PDF, 'ar']);
  return seeds;
}

const day = (n: number) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString();

export const mockResources: Resource[] = [];

export const mockCourses: Course[] = COURSE_SEEDS.map(
  ([slug, title, stage, semester, color], i) => {
    const id = `course-${i + 1}`;
    seedsFor(title, i).forEach(([type, category, rTitle, url, language], j) => {
      mockResources.push({
        id: `res-${i + 1}-${j + 1}`,
        courseId: id,
        courseSlug: slug,
        courseTitle: title,
        type,
        category,
        title: rTitle,
        description: null,
        url,
        fileUrl: null,
        language,
        tags: ['sample'],
        source: type === 'video' ? 'freeCodeCamp.org' : null,
        sortOrder: j,
        isPublished: true,
        openCount: (i * 7 + j * 3) % 20,
        createdAt: day(i * 3 + j),
      });
    });
    return {
      id,
      slug,
      code: null,
      title,
      stage,
      semester,
      description: `Sample description for ${title}. Real content is added from the admin page.`,
      instructor: null,
      prefinalWeight: 50,
      color,
      sortOrder: i,
      isPublished: true,
      counts: { video: 0, pdf: 0, link: 0 },
    };
  },
);

const GENERAL: [ResourceType, Category, string, string][] = [
  ['link', 'tool', 'MDN Web Docs (sample)', 'https://developer.mozilla.org/'],
  ['link', 'tutorial', 'The Python Tutorial (sample)', 'https://docs.python.org/3/tutorial/'],
  ['link', 'book', 'OpenStax free textbooks (sample)', 'https://openstax.org/'],
  ['video', 'other', 'How to study programming (sample)', DEMO_VIDEOS[0]],
];

GENERAL.forEach(([type, category, title, url], j) => {
  mockResources.push({
    id: `res-general-${j + 1}`,
    courseId: null,
    courseSlug: null,
    courseTitle: null,
    type,
    category,
    title,
    description: null,
    url,
    fileUrl: null,
    language: 'en',
    tags: ['sample'],
    source: null,
    sortOrder: j,
    isPublished: true,
    openCount: j,
    createdAt: day(30 + j),
  });
});

for (const c of mockCourses) {
  for (const r of mockResources) if (r.courseId === c.id) c.counts[r.type] += 1;
}
