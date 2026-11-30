/**
 * Career Accelerator Program: the career, industry and competition track that runs alongside each course.
 * Wording supplied by the Vertex team. Edit freely; nothing here is a statistic or a placement promise.
 */
import type { CourseSlug } from './courses'

export interface Pillar {
  id: string
  title: string
  summary: string
  items: string[]
  note?: string
}

export interface CareerTrack {
  programName: string
  technical: string[]
  capstones: string[]
  journey: { month: string; title: string; items: string[] }[]
}

export const ecosystem = [
  { word: 'Code', text: 'Technical training and development' },
  { word: 'Career', text: 'Placement and interview preparation' },
  { word: 'Compete', text: 'Coding competitions and hackathons' },
  { word: 'Innovate', text: 'SIH, projects and startup mentoring' },
  { word: 'Connect', text: 'Expert sessions, networking and developer community' },
] as const

export const ecosystemLine = 'Learn. Build. Compete. Innovate. Get Career Ready.'

export const technicalExtras = [
  'Weekly coding assignments',
  'Practical coding examinations',
  'Mini-project development',
  'One major industry-oriented capstone project',
  'GitHub portfolio development',
]

export const sharedPillars: Pillar[] = [
  {
    id: 'career',
    title: 'Career development and placement preparation',
    summary: 'Career Accelerator services that prepare you for applications and interviews.',
    items: [
      'Career guidance and counselling',
      'One-to-one mock interview sessions',
      'Company-specific aptitude test preparation',
      'Technical interview preparation',
      'HR interview preparation',
      'Resume building and optimisation',
      'LinkedIn profile optimisation',
      'GitHub portfolio review',
      'Job application strategy',
      'Communication and soft skills development',
    ],
    note: 'Every student gets an individual career assessment and a personalised career roadmap.',
  },
  {
    id: 'industry',
    title: 'Industry exposure and expert sessions',
    summary: 'Meet professionals from the software industry.',
    items: [
      'Monthly expert sessions',
      'Live industry interaction',
      'Software developers sharing their experience',
      'HR and recruiter interaction',
      'Startup founder sessions',
      'Real-world software development workflows',
      'Industry trends and technology updates',
    ],
    note: 'Guests from software development, data science and AI, cybersecurity, cloud computing, product management and IT recruitment.',
  },
  {
    id: 'compete',
    title: 'Competitions, hackathons and innovation',
    summary: 'Regular challenges that build speed, confidence and teamwork.',
    items: [
      'Smart India Hackathon (SIH) problem statement selection',
      'Team formation and mentoring',
      'Idea validation',
      'Solution architecture',
      'Prototype development',
      'PPT and presentation preparation',
      'Project pitching and evaluation preparation',
    ],
  },
  {
    id: 'portfolio',
    title: 'Project development and professional portfolio',
    summary: 'Leave with work you can show an employer.',
    items: [
      'Practical mini-projects',
      'One major full-stack application',
      'GitHub repositories with project documentation',
      'A live deployed project',
      'Project presentation',
      'Technical documentation',
      'Course-completion certificate',
      'Personal developer portfolio',
    ],
  },
  {
    id: 'community',
    title: 'Student community, leaderboard and recognition',
    summary: 'A competitive, encouraging place to learn.',
    items: [
      'Student leaderboard ranked on performance',
      'Coding points for problem-solving',
      'Weekly challenges for consistency',
      'Badges and achievements',
      'Student of the Month',
      'Hackathon rankings',
      'Attendance points',
      'GitHub contribution tracking',
      'Referral rewards',
    ],
    note: 'Three achievement levels: Bronze Developer, Silver Developer and Gold Developer.',
  },
]

export const competitions: { activity: string; frequency: string }[] = [
  { activity: 'Coding challenge', frequency: 'Weekly' },
  { activity: 'Debugging competition', frequency: 'Monthly' },
  { activity: 'Programming quiz', frequency: 'Monthly' },
  { activity: 'Code battle', frequency: 'Monthly' },
  { activity: 'Project presentation', frequency: 'Monthly' },
  { activity: 'Internal hackathon', frequency: 'Once per course' },
  { activity: 'External hackathon participation', frequency: 'As announced' },
  { activity: 'Smart India Hackathon (SIH) guidance', frequency: 'As announced' },
]

/** What the standard course fee includes. */
export const inclusions: { benefit: string; inclusion: string }[] = [
  { benefit: 'Complete full stack training', inclusion: 'Included' },
  { benefit: 'Live practical sessions', inclusion: 'Included' },
  { benefit: 'Assignments and mini-projects', inclusion: 'Included' },
  { benefit: 'Major capstone project', inclusion: 'Included' },
  { benefit: 'Resume building workshop', inclusion: 'Included' },
  { benefit: 'Career guidance', inclusion: 'Included' },
  { benefit: 'Mock interviews', inclusion: '2 sessions' },
  { benefit: 'Aptitude preparation', inclusion: 'Included' },
  { benefit: 'Expert sessions', inclusion: 'Monthly' },
  { benefit: 'Coding competitions', inclusion: 'Included' },
  { benefit: 'Internal hackathon', inclusion: 'Included' },
  { benefit: 'Student leaderboard', inclusion: 'Included' },
  { benefit: 'GitHub portfolio guidance', inclusion: 'Included' },
  { benefit: 'SIH project counselling', inclusion: 'Group mentoring' },
  { benefit: 'Course-completion certificate', inclusion: 'Included' },
]

export const tracks: Record<CourseSlug, CareerTrack> = {
  'python-full-stack': {
    programName: 'Python Full Stack + Career Accelerator Program',
    technical: [
      'Python programming',
      'Object-oriented programming',
      'HTML5, CSS3 and JavaScript',
      'React.js',
      'Django / Django REST Framework',
      'MySQL / PostgreSQL',
      'Git and GitHub',
      'API development and integration',
      'Deployment and hosting',
    ],
    capstones: [
      'Job Portal Application',
      'Learning Management System',
      'Online Examination System',
      'Hospital Management System',
      'E-commerce Platform',
      'AI-powered Resume Analyser',
    ],
    journey: [
      {
        month: 'Month 1',
        title: 'Foundation and skill development',
        items: ['Python fundamentals and OOP', 'Frontend fundamentals', 'Git and GitHub', 'Aptitude foundation', 'Resume preparation', 'First coding competition'],
      },
      {
        month: 'Month 2',
        title: 'Full stack and industry readiness',
        items: ['Django and databases', 'React.js and API integration', 'Mini-project development', 'Expert interaction session', 'Technical mock interviews', 'Internal coding hackathon'],
      },
      {
        month: 'Month 3',
        title: 'Career launch and innovation',
        items: ['Full-stack capstone project', 'Deployment and portfolio', 'One-to-one mock interviews', 'Company-specific aptitude preparation', 'HR interview preparation', 'SIH and hackathon mentoring', 'Final project demonstration'],
      },
    ],
  },
  'java-full-stack': {
    programName: 'Java Full Stack + Career Accelerator Program',
    technical: [
      'Core Java programming',
      'Object-oriented programming, collections and exceptions',
      'JDBC',
      'HTML5, CSS3 and JavaScript',
      'React.js',
      'Spring Boot',
      'Spring Data JPA / Hibernate',
      'REST APIs and Spring Security',
      'MySQL',
      'Git and GitHub',
      'Deployment and hosting',
    ],
    capstones: [
      'Job Portal Application',
      'Banking Management System',
      'Hospital Management System',
      'Online Examination System',
      'E-commerce Platform',
      'Employee and Payroll Management System',
    ],
    journey: [
      {
        month: 'Month 1',
        title: 'Foundation and skill development',
        items: ['Core Java, OOP and collections', 'Frontend fundamentals', 'Git and GitHub', 'Aptitude foundation', 'Resume preparation', 'First coding competition'],
      },
      {
        month: 'Month 2',
        title: 'Full stack and industry readiness',
        items: ['JDBC, Spring Boot and MySQL', 'React.js and API integration', 'Mini-project development', 'Expert interaction session', 'Technical mock interviews', 'Internal coding hackathon'],
      },
      {
        month: 'Month 3',
        title: 'Career launch and innovation',
        items: ['Full-stack capstone project', 'Spring Security, deployment and portfolio', 'One-to-one mock interviews', 'Company-specific aptitude preparation', 'HR interview preparation', 'SIH and hackathon mentoring', 'Final project demonstration'],
      },
    ],
  },
}
