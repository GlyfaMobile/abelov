// All page copy lives here. Items marked "placeholder" in ANIMATION_SCRIPT.md
// (colours, courses, services, prices, stats, contact details) need confirming.

export const brand = {
  name: 'Abelov',
  navy: '#0f1b3d',
  sales: '#2f6bff',
  engineering: '#ff7a1a',
  academy: '#22c55e',
};

export const courses = [
  { title: 'Computer basics & digital literacy', meta: '4 weeks · Beginner · In person' },
  { title: 'Web & app development', meta: '12 weeks · Beginner to intermediate · In person + online' },
  { title: 'Graphic design & digital marketing', meta: '8 weeks · Beginner · In person + online' },
  { title: 'Hardware & repair', meta: '6 weeks · Hands-on in our Engineering workshop' },
];

// `beats` = how many screens of scroll the section takes. Each beat shows one card.
export const sections = [
  {
    id: 'hero',
    nav: null,
    beats: 1,
    eyebrow: 'Sales · Engineering · IT Academy',
    title: 'Everything tech, under one roof.',
    body: 'Buy your devices, get them repaired, and learn the digital skills to use them, all at Abelov.',
  },
  {
    id: 'sales',
    nav: 'Sales',
    accent: brand.sales,
    beats: 3,
    eyebrow: 'Sales',
    title: 'The right device, from people who know it.',
    cards: [
      { title: 'Laptops, phones and accessories', text: 'New devices, chargers, storage, networking gear and more.' },
      { title: 'Genuine products, with warranty', text: 'Everything we sell is original and covered if something goes wrong.' },
      { title: 'Help choosing the right device', text: 'Tell us what you need it for and we’ll match it to your budget.' },
    ],
    cta: { label: 'Ask about a device', need: 'buy' },
  },
  {
    id: 'engineering',
    nav: 'Engineering',
    accent: brand.engineering,
    beats: 4,
    eyebrow: 'Engineering',
    title: 'We fix laptops, phones and more.',
    steps: true,
    cards: [
      { title: 'Bring it in', text: 'Drop off your device and get a repair ticket.' },
      { title: 'We diagnose it', text: 'Our engineers find the real fault and tell you the cost before any work starts.' },
      { title: 'We fix it', text: 'Screens, batteries, charging ports, software and virus removal, data recovery.' },
      { title: 'Ready for pickup', text: 'We let you know the moment it’s done and tested.' },
    ],
    cta: { label: 'Book a repair', need: 'repair' },
  },
  {
    id: 'academy',
    nav: 'IT Academy',
    accent: brand.academy,
    beats: 4,
    eyebrow: 'IT Academy',
    title: 'Learn the digital skills that pay.',
    cards: courses.map((c) => ({ title: c.title, text: c.meta })),
    cta: { label: 'Join a class', need: 'course' },
  },
  {
    id: 'workspace',
    nav: 'Workspace',
    accent: brand.academy,
    beats: 4,
    eyebrow: 'Workspace',
    title: 'Work without interruptions.',
    body: 'Reliable solar power and Starlink internet, so you can keep working when the grid goes down.',
    cards: [
      { title: 'A desk, a plug and fast internet', text: 'Long tables, a plug at every seat and a coffee corner.' },
      { title: 'Solar power, so no outages', text: 'Panels and batteries keep the lights and plugs on when the grid is off.' },
      { title: 'Starlink internet', text: 'Fast satellite internet that doesn’t depend on local lines.' },
      { title: 'Daily, weekly or monthly passes', text: 'Day pass · Weekly pass · Monthly pass. Ask us for prices.' },
    ],
    cta: { label: 'Book a desk', need: 'workspace' },
  },
  {
    id: 'why',
    nav: null,
    beats: 1,
    eyebrow: 'Why Abelov',
    title: 'One place for all your tech.',
    stats: [
      { value: '1,000+', label: 'devices sold' },
      { value: '800+', label: 'repairs done' },
      { value: '300+', label: 'students trained' },
    ],
    quotes: [
      { text: 'They fixed my laptop screen the same week, and it works like new.', who: 'Repair customer' },
      { text: 'The web development class got me my first paid project.', who: 'IT Academy student' },
      { text: 'The only place in town where the power and internet never go off.', who: 'Workspace member' },
    ],
  },
  {
    id: 'contact',
    nav: 'Contact',
    beats: 1,
    eyebrow: 'Contact',
    title: 'Come see us.',
  },
];

export const contact = {
  address: 'Address to confirm',
  hours: 'Mon–Sat, 8am – 6pm (to confirm)',
  phone: '+000 000 000 0000',
  whatsapp: '', // e.g. '2348000000000' to enable the WhatsApp link
};

export const needs = [
  { value: 'buy', label: 'Buy a device' },
  { value: 'repair', label: 'Repair' },
  { value: 'course', label: 'Course' },
  { value: 'workspace', label: 'Workspace' },
];
