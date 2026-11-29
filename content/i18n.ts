/**
 * English / Marathi strings for key headings and CTAs.
 * [REVIEW MARATHI] All Marathi text is a draft and must be checked by a native speaker before launch.
 */
export type Lang = 'en' | 'mr'

export const dict = {
  'cta.enquire': { en: 'Enquire Now', mr: 'आत्ताच चौकशी करा' },
  'cta.whatsapp': { en: 'Chat on WhatsApp', mr: 'WhatsApp वर बोला' },
  'cta.call': { en: 'Call us', mr: 'आम्हाला कॉल करा' },
  'cta.viewCourse': { en: 'Explore course', mr: 'कोर्स पहा' },
  'nav.courses': { en: 'Courses', mr: 'कोर्सेस' },
  'nav.about': { en: 'About', mr: 'आमच्याबद्दल' },
  'nav.contact': { en: 'Admissions', mr: 'प्रवेश' },
  'home.heroTitle': { en: 'From first line of code to first deploy.', mr: 'कोडच्या पहिल्या ओळीपासून पहिल्या डिप्लॉयपर्यंत.' },
  'home.heroSub': {
    en: 'Python and Java Full Stack courses in Satara. Learn the skills, build real projects and work in a team on a live project.',
    mr: 'साताऱ्यात पायथन आणि जावा फुल स्टॅक कोर्सेस. कौशल्ये शिका, खरे प्रोजेक्ट्स बनवा आणि टीममध्ये लाइव्ह प्रोजेक्टवर काम करा.',
  },
  'home.coursesTitle': { en: 'Choose your stack', mr: 'तुमचा स्टॅक निवडा' },
  'home.whyTitle': { en: 'Why Vertex', mr: 'व्हर्टेक्स का?' },
  'home.pathTitle': { en: 'Learn → Build → Ship → Get hired', mr: 'शिका → बनवा → शिप करा → नोकरी मिळवा' },
  'home.roadmapTitle': { en: '2 Mini Projects + 1 Major Project + Live Project', mr: '२ मिनी प्रोजेक्ट्स + १ मेजर प्रोजेक्ट + लाइव्ह प्रोजेक्ट' },
  'home.faqTitle': { en: 'Questions, answered', mr: 'प्रश्नांची उत्तरे' },
  'enquiry.title': { en: 'Start your enquiry', mr: 'तुमची चौकशी सुरू करा' },
  'enquiry.sub': {
    en: 'Share a few details and our team will call you back. Prefer chatting? Message us on WhatsApp.',
    mr: 'थोडी माहिती द्या, आमची टीम तुम्हाला परत कॉल करेल. चॅट करायचे आहे? WhatsApp वर मेसेज करा.',
  },
  'course.syllabusTitle': { en: 'Module-by-module syllabus', mr: 'मॉड्यूलनुसार अभ्यासक्रम' },
  'course.projectsTitle': { en: 'What you will build', mr: 'तुम्ही काय बनवाल' },
  'thanks.title': { en: 'Thank you! We got your enquiry.', mr: 'धन्यवाद! तुमची चौकशी आम्हाला मिळाली.' },
} as const satisfies Record<string, Record<Lang, string>>

export type I18nKey = keyof typeof dict

export function t(key: I18nKey, lang: Lang): string {
  return dict[key][lang]
}
