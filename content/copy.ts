/** Site-wide headings and call-to-action labels. Edit wording here. */
export const copy = {
  'cta.enquire': 'Enquire Now',
  'cta.whatsapp': 'Chat on WhatsApp',
  'cta.call': 'Call us',
  'cta.viewCourse': 'Explore course',
  'nav.courses': 'Courses',
  'nav.about': 'About',
  'nav.contact': 'Admissions',
  'home.heroTitle': 'From first line of code to first deploy.',
  'home.heroSub': 'Python and Java Full Stack courses in Satara. Learn the skills, build real projects and work in a team on a live project.',
  'home.coursesTitle': 'Choose your stack',
  'home.whyTitle': 'Why Vertex',
  'home.pathTitle': 'Learn → Build → Ship → Get hired',
  'home.roadmapTitle': '2 Mini Projects + 1 Major Project + Live Project',
  'home.faqTitle': 'Questions, answered',
  'enquiry.title': 'Start your enquiry',
  'enquiry.sub': 'Share a few details and our team will call you back. Prefer chatting? Message us on WhatsApp.',
  'course.syllabusTitle': 'Module-by-module syllabus',
  'course.projectsTitle': 'What you will build',
  'thanks.title': 'Thank you! We got your enquiry.',
} as const

export type CopyKey = keyof typeof copy
