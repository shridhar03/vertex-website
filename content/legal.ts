import { site } from './site'

/** Facts shared by the legal pages. Review with a lawyer before relying on them. */
export const legal = {
  effective: '13 December 2026',
  fiduciary: `${site.name}, ${site.address}, ${site.locality} ${site.postalCode}, ${site.region}, India`,
  grievance: { title: 'Grievance Officer', email: site.email, phone: site.phone, hours: `${site.days}, ${site.hours}` },
  /** Personal data we collect, why, legal basis and how long we keep it (DPDP Act 2023, s.5 notice). */
  data: [
    { what: 'Name, phone number, email (optional), course and preferred batch', where: 'Enquiry and admission forms', why: 'To reply to your enquiry, counsel you and arrange admission', basis: 'Your consent', keep: '12 months after your last contact, or until you withdraw consent' },
    { what: 'Page you enquired from and campaign tags (UTM)', where: 'Enquiry form, automatically', why: 'To know which page or advert helped you find us', basis: 'Your consent (part of the enquiry)', keep: 'Same as the enquiry' },
    { what: 'A one-way hash of your IP address (never the IP itself)', where: 'Enquiry form, automatically', why: 'To block spam and limit repeated submissions', basis: 'Legitimate use: security of our service', keep: '30 days' },
    { what: 'Admission, fee and certificate records', where: 'At the institute, when you enrol', why: 'To run the course, issue receipts and certificates', basis: 'Your consent and performance of the course; tax law', keep: 'As long as tax and accounting law requires (generally 8 years)' },
    { what: 'Theme choice, cookie choices and your practice progress', where: 'Stored only in your own browser (local storage)', why: 'To remember your settings', basis: 'Strictly necessary', keep: 'Until you clear your browser data' },
  ],
  /** Third parties that receive data or that your browser contacts. */
  thirdParties: [
    { name: 'Supabase (database and form processing)', purpose: 'Stores enquiry form submissions securely on our behalf', data: 'Enquiry details listed above', where: 'Supabase cloud, Mumbai region (ap-south-1)' },
    { name: 'Hostinger (website hosting)', purpose: 'Serves this website', data: 'Standard server logs (IP address, browser, pages requested)', where: 'Hostinger data centres' },
    { name: 'Google Maps (only if you allow it)', purpose: 'Shows our location map on the Admissions page', data: 'Your IP address and Google cookies, under Google’s privacy policy', where: 'Google' },
    { name: 'WhatsApp / Meta (only if you tap a WhatsApp button)', purpose: 'Opens a chat with us', data: 'Whatever you send in WhatsApp, under WhatsApp’s privacy policy', where: 'Meta' },
    { name: 'jsDelivr and cdnjs (only when you press Run in coding practice)', purpose: 'Download the Python and SQL engines that run your code in your own browser', data: 'Your IP address (standard web request); your code never leaves your browser', where: 'Public content delivery networks' },
  ],
}
