/**
 * Lead educator profile. Facts come from Prof. Shridhar Chavan's own portfolio and resume.
 * Keep this factual: no invented student numbers, placements or reviews.
 */
export const educator = {
  name: 'Prof. Shridhar Chavan',
  role: 'Educator, Python & Java Full Stack',
  photo: '/educator/profile-540',
  /** Wide action photo (jpg + webp share this base path). */
  speakingPhoto: { src: '/educator/speaking-1179', width: 1179, height: 693, alt: 'Prof. Shridhar Chavan speaking at a microphone at a technology event' },
  location: 'Satara, Maharashtra',
  summary:
    'Computer Science (MCA) graduate and UGC NET qualified educator from Satara, building with the MERN stack and exploring AI/ML and NLP. Classes follow the same approach as real work: build it, test it, deploy it.',
  portfolio: 'https://shridhar03.github.io/portfolio/',
  resume: 'https://shridhar03.github.io/portfolio/Shridhar_Chavan_Resume.pdf',
  linkedin: 'https://www.linkedin.com/in/shridhar-chavan/',
  highlights: [
    { label: 'UGC NET', value: 'Qualified, January 2025' },
    { label: 'MCA', value: 'Government College of Engineering, Karad · GPA 8.74 / 10' },
    { label: 'Industry', value: 'Trainee Frontend Developer, CodexLabz Technologies, Sangli (2024)' },
  ],
  education: [
    { degree: 'MCA', school: 'Government College of Engineering, Karad', period: '2022 – 2024' },
    { degree: 'BA Economics', school: 'Shivaji University, Kolhapur', period: '2019 – 2022' },
  ],
  certifications: [
    'Google Cloud Professional Machine Learning',
    'Google Cloud Foundation',
    'Microsoft Azure ML Fundamentals',
    'Bootstrap Framework',
  ],
  skills: ['MERN stack (MongoDB, Express, React, Node.js)', 'Java, JavaScript, TypeScript, C, C++', 'AI/ML and NLP, LLM integration', 'three.js, GSAP and creative web'],
  leadership: [
    'Aptitude Coordinator, Training & Placement Office (MCA), 2024',
    'Organiser, TECH-Manch, Avishkar 2024, GCEK',
    'General Secretary, Chh. Shivaji College, Satara, 2022',
  ],
} as const
