import { site } from './site'

/**
 * Course content: single source of truth for course pages, JSON-LD and the Notion content database seed.
 * Modules and projects follow the institute's brief. Bracketed values are placeholders for staff to fill.
 */
export type CourseSlug = 'python-full-stack' | 'java-full-stack'
export type Accent = 'python' | 'java'
export type ProjectKind = 'mini' | 'major' | 'live'

export interface Module {
  title: string
  topics: string[]
}
export interface Project {
  kind: ProjectKind
  label: string
  title: string
  summary: string
  stack: string[]
}
export interface Faq {
  q: string
  a: string
}
export interface Course {
  slug: CourseSlug
  accent: Accent
  title: string
  shortTitle: string
  kicker: string
  /** Optional badge shown on the course card, hero and brochure. */
  badge?: string
  heroLine: string
  seoTitle: string
  seoDescription: string
  audience: { title: string; text: string }[]
  outcomes: string[]
  modules: Module[]
  tools: string[]
  projects: Project[]
  duration: string
  batches: string
  mode: string
  fees: string
  /** Full course fee in rupees (one price, includes the certificate). */
  pricing: { price: number }
  /** Free downloadable brochure (PDF in /public). */
  brochure: string
  faq: Faq[]
}

const liveProject = (stackHint: string[]): Project => ({
  kind: 'live',
  label: 'Live Project Experience',
  title: 'Work in a team on a real project',
  summary:
    'Join a small team on a real client or institute project. You use a Git branching workflow, open pull requests, review each other’s code and attend short sprint stand-ups, the way software teams work.',
  stack: ['Git & GitHub', 'Pull requests', 'Code review', 'Sprint stand-ups', ...stackHint],
})

const sharedFaq: Faq[] = [
  {
    q: 'Do I need any coding experience?',
    a: 'No. The course starts from the basics. If you can use a computer and are ready to practise, you can join.',
  },
  {
    q: 'What are the batch timings?',
    a: 'The next batch starts on 20 December 2026. Tell us your preferred time in the enquiry form and we will suggest the best batch.',
  },
  {
    q: 'How long is the course and what are the fees?',
    a: 'Both courses run for 3 months. Python Full Stack is ₹9,999 and Java Full Stack is ₹9,499 for the complete course, including the course completion certificate. The first 10 admissions get ₹1,000 off (₹8,999 and ₹8,499).',
  },
  {
    q: 'Will I get a certificate?',
    a: 'Yes. You receive a Vertex Technologies course-completion certificate after finishing the course and the major project.',
  },
  {
    q: 'Do you help with jobs?',
    a: '[DESCRIBE REAL PLACEMENT SUPPORT, e.g. resume reviews, mock interviews. Do not promise placements.]',
  },
  {
    q: 'Is the course online or at the Satara campus?',
    a: `Mode: [ONLINE / OFFLINE / BOTH]. Visit us at ${site.address}, ${site.locality} to see the lab.`,
  },
]

export const courses: Record<CourseSlug, Course> = {
  'python-full-stack': {
    slug: 'python-full-stack',
    accent: 'python',
    title: 'Python Programming – Full Stack',
    shortTitle: 'Python Full Stack',
    kicker: 'Python · React · Django · PostgreSQL',
    badge: 'Foundation to FDE',
    heroLine: 'Write Python, build React frontends, power them with Django APIs, and deploy the whole thing.',
    seoTitle: 'Python Full Stack Course in Satara | Vertex Technologies',
    seoDescription:
      'Learn Python, React, Django REST Framework and PostgreSQL in Satara. 2 mini projects, 1 major project and live-project experience. Enquire now.',
    audience: [
      { title: 'Students', text: 'BCA, BCS, BSc, BE and diploma students who want job-ready skills alongside college.' },
      { title: 'Freshers', text: 'Graduates who want a practical portfolio of projects before applying for developer roles.' },
      { title: 'Career switchers', text: 'Anyone moving into software who wants a beginner-friendly language with a big job market.' },
    ],
    outcomes: [
      'Write clean, object-oriented Python',
      'Build responsive frontends with HTML, CSS, JavaScript and React',
      'Create secure REST APIs with Django REST Framework (or FastAPI)',
      'Design and query PostgreSQL databases',
      'Use Git and GitHub like a professional team',
      'Deploy a full-stack application to the internet',
    ],
    modules: [
      { title: 'Python core & OOP', topics: ['Syntax, variables and types', 'Control flow and functions', 'Classes, objects, inheritance', 'Modules, files and exceptions'] },
      { title: 'Data structures', topics: ['Lists, tuples, sets, dictionaries', 'Comprehensions', 'Stacks, queues and searching', 'Problem-solving practice'] },
      { title: 'HTML, CSS & JavaScript', topics: ['Semantic HTML', 'Flexbox, Grid and responsive design', 'Modern JavaScript (ES6+)', 'DOM and fetch'] },
      { title: 'React', topics: ['Components and props', 'State and hooks', 'Routing', 'Consuming REST APIs'] },
      { title: 'Django / Django REST Framework (or FastAPI)', topics: ['Models, views and the ORM', 'Serializers and viewsets', 'Admin panel', 'FastAPI basics'] },
      { title: 'SQL & PostgreSQL', topics: ['Tables, keys and relations', 'Joins and aggregates', 'Indexes', 'Migrations'] },
      { title: 'Git & GitHub', topics: ['Commits and branches', 'Pull requests', 'Resolving conflicts', 'Team workflow'] },
      { title: 'REST APIs & auth', topics: ['REST design', 'Authentication with tokens/JWT', 'Permissions', 'Testing APIs'] },
      { title: 'Deployment', topics: ['Environment variables', 'Hosting the API and database', 'Deploying the React app', 'Domains and HTTPS'] },
    ],
    tools: ['Python', 'VS Code', 'HTML', 'CSS', 'JavaScript', 'React', 'Django', 'Django REST Framework', 'FastAPI', 'PostgreSQL', 'SQLite', 'Git', 'GitHub', 'Postman'],
    projects: [
      {
        kind: 'mini',
        label: 'Mini Project 1',
        title: 'Student Task Manager',
        summary: 'Start as a Python command-line app with SQLite, then turn it into a simple web app.',
        stack: ['Python', 'SQLite', 'CLI → Web'],
      },
      {
        kind: 'mini',
        label: 'Mini Project 2',
        title: 'Weather / News Dashboard',
        summary: 'A React dashboard that pulls live data from a public REST API, with search and loading states.',
        stack: ['React', 'Public REST API', 'JavaScript'],
      },
      {
        kind: 'major',
        label: 'Major Project',
        title: 'E-commerce or Learning-Management Platform',
        summary: 'A complete full-stack product with login, payments in test mode and a live deployment.',
        stack: ['React', 'Django REST', 'PostgreSQL', 'Auth', 'Test-mode payments', 'Deployed'],
      },
      liveProject(['Python', 'React']),
    ],
    duration: '3 months',
    batches: 'New batch starts 20 December 2026',
    mode: '[ONLINE / OFFLINE / BOTH]',
    fees: '₹9,999 for the complete course, including the course completion certificate',
    pricing: { price: 9999 },
    brochure: '/brochures/vertex-python-full-stack-brochure.pdf',
    faq: [
      { q: 'Why Python for full stack?', a: 'Python is readable for beginners and widely used for web back ends, automation and data work, so the skills carry over to many roles.' },
      ...sharedFaq,
    ],
  },
  'java-full-stack': {
    slug: 'java-full-stack',
    accent: 'java',
    title: 'Java Programming – Full Stack',
    shortTitle: 'Java Full Stack',
    kicker: 'Java · Spring Boot · React · MySQL',
    heroLine: 'Master Core Java, build secure Spring Boot APIs, connect them to React and MySQL, and ship it.',
    seoTitle: 'Java Full Stack Course in Satara | Vertex Technologies',
    seoDescription:
      'Learn Core Java, Spring Boot, Hibernate, React and MySQL in Satara. 2 mini projects, 1 major project and live-project experience. Enquire now.',
    audience: [
      { title: 'Students', text: 'BCA, BCS, BSc, BE and diploma students preparing for enterprise developer roles.' },
      { title: 'Freshers', text: 'Graduates targeting service and product companies that build on Java and Spring.' },
      { title: 'Career switchers', text: 'Anyone who wants a structured, strongly-typed language used by large organisations.' },
    ],
    outcomes: [
      'Write solid object-oriented Java with collections and exceptions',
      'Connect Java to databases with JDBC and Hibernate/JPA',
      'Build REST APIs with Spring Boot and secure them with Spring Security',
      'Create React frontends that talk to your APIs',
      'Design MySQL databases',
      'Use Git and GitHub and deploy a full-stack app',
    ],
    modules: [
      { title: 'Core Java & OOP', topics: ['JDK, syntax and types', 'Classes, objects, inheritance, polymorphism', 'Interfaces and abstract classes', 'Packages'] },
      { title: 'Collections & exceptions', topics: ['List, Set, Map', 'Generics', 'Streams and lambdas', 'Exception handling'] },
      { title: 'JDBC', topics: ['Connecting to MySQL', 'Prepared statements', 'Transactions', 'DAO pattern'] },
      { title: 'HTML, CSS & JavaScript', topics: ['Semantic HTML', 'Flexbox, Grid and responsive design', 'Modern JavaScript (ES6+)', 'DOM and fetch'] },
      { title: 'React', topics: ['Components and props', 'State and hooks', 'Routing', 'Consuming REST APIs'] },
      { title: 'Spring Boot', topics: ['Dependency injection', 'Controllers and services', 'Configuration and profiles', 'Validation'] },
      { title: 'Spring Data JPA / Hibernate', topics: ['Entities and repositories', 'Relationships', 'Queries', 'Pagination'] },
      { title: 'REST APIs & Spring Security', topics: ['REST design', 'JWT authentication', 'Role-based access', 'Testing APIs'] },
      { title: 'MySQL', topics: ['Schema design', 'Joins and aggregates', 'Indexes', 'Backups'] },
      { title: 'Git & GitHub', topics: ['Commits and branches', 'Pull requests', 'Resolving conflicts', 'Team workflow'] },
      { title: 'Deployment', topics: ['Packaging Spring Boot apps', 'Hosting the API and database', 'Deploying the React app', 'Domains and HTTPS'] },
    ],
    tools: ['Java', 'IntelliJ IDEA', 'Eclipse', 'Maven', 'HTML', 'CSS', 'JavaScript', 'React', 'Spring Boot', 'Spring Security', 'Hibernate', 'MySQL', 'Git', 'GitHub', 'Postman'],
    projects: [
      {
        kind: 'mini',
        label: 'Mini Project 1',
        title: 'Library Management System',
        summary: 'Manage books, members and loans with Core Java, JDBC and a MySQL database.',
        stack: ['Core Java', 'JDBC', 'MySQL'],
      },
      {
        kind: 'mini',
        label: 'Mini Project 2',
        title: 'Employee Management REST API',
        summary: 'A Spring Boot REST API for employees and departments, with a React frontend on top.',
        stack: ['Spring Boot', 'REST', 'React'],
      },
      {
        kind: 'major',
        label: 'Major Project',
        title: 'Banking or Hospital-Management System',
        summary: 'A complete full-stack system with JWT login, roles and a live deployment.',
        stack: ['React', 'Spring Boot', 'MySQL', 'JWT auth', 'Deployed'],
      },
      liveProject(['Java', 'Spring Boot']),
    ],
    duration: '3 months',
    batches: 'New batch starts 20 December 2026',
    mode: '[ONLINE / OFFLINE / BOTH]',
    fees: '₹9,499 for the complete course, including the course completion certificate',
    pricing: { price: 9499 },
    brochure: '/brochures/vertex-java-full-stack-brochure.pdf',
    faq: [
      { q: 'Why Java for full stack?', a: 'Java and Spring Boot are widely used for enterprise and banking software, and the strong typing builds good engineering habits.' },
      ...sharedFaq,
    ],
  },
}

export const courseList: Course[] = [courses['python-full-stack'], courses['java-full-stack']]

export function getCourse(slug: string): Course | undefined {
  return (courses as Record<string, Course>)[slug]
}

/** The shared 4-step roadmap shown on Home and both course pages. */
export const roadmapSteps = [
  { kind: 'mini', label: 'Mini Project 1', text: 'Learn the fundamentals by building a small, complete app.' },
  { kind: 'mini', label: 'Mini Project 2', text: 'Connect a frontend to a real API.' },
  { kind: 'major', label: 'Major Project', text: 'Ship a full-stack product with auth and a live deployment.' },
  { kind: 'live', label: 'Live Project', text: 'Work in a team on a real project with Git, reviews and stand-ups.' },
] as const
