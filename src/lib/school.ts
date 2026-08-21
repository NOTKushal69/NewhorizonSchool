/**
 * Single source of truth for every fact shown on the site.
 *
 * Sourcing: values here come from the school crest, the Grade XI admission
 * poster, and the map embed on the old site. Anything not on those is marked
 * PLACEHOLDER — confirm with the school before publishing. Nothing here is
 * invented (no student counts, exam results, or awards that weren't supplied).
 */

export const school = {
  name: "New Horizon Awasiya Secondary School",
  shortName: "New Horizon",
  /** Name as it appears on the official crest. */
  crestName: "New Horizon Higher Secondary School",
  tagline: "Quality Education, Our Commitment",
  subTagline: "Children are our future.",
  /** From the crest banner — 2049 Bikram Sambat (≈ 1992 AD). */
  establishedBS: "2049 B.S.",
  establishedAD: 1992,

  address: {
    line: "Tansen-7, Palpa",
    city: "Tansen",
    district: "Palpa",
    province: "Lumbini Province",
    country: "Nepal",
    /** From the map embed on the school's previous site. */
    geo: { lat: 27.8603, lng: 83.5453 },
  },

  phones: ["075-522626", "9857028244"],
  /** PLACEHOLDER — no public email was supplied; confirm before publishing. */
  email: "info@newhorizon.edu.np",
  website: "www.newhorizon.edu.np",

  /**
   * WhatsApp number that form submissions are sent to, in international
   * format with no "+", spaces or leading 0 (Nepal country code 977 +
   * 9857028244). Change this to the school's real WhatsApp-enabled number.
   */
  whatsappNumber: "9779857028244",

  social: {
    // PLACEHOLDER — add the school's real profile URLs, or leave null to hide.
    facebook: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
  },

  officeHours: "Sunday – Friday, 10:00 AM – 4:00 PM",
} as const;

/** The live admission drive, shown in the pop-up and across the site. */
export const admission = {
  open: true,
  grade: "Grade XI",
  academicYearBS: "2083",
  headline: "Admissions Open",
  streams: [
    {
      key: "science",
      name: "Science",
      blurb:
        "For students aiming at engineering, medicine, IT and pure sciences.",
      optionals: ["Biology", "Computer Science"],
    },
    {
      key: "management",
      name: "Management",
      blurb:
        "For students heading toward business, hospitality, banking and commerce.",
      optionals: ["Hotel Management", "Computer Science"],
    },
  ],
} as const;

/** The four commitments printed on the admission poster. */
export const highlights = [
  {
    title: "Qualified & Experienced Teachers",
    body: "A committed teaching team that knows how to bring out each student's best.",
    icon: "teacher",
  },
  {
    title: "Discipline & Conducive Learning Environment",
    body: "A calm, respectful campus where students can focus and grow.",
    icon: "shield",
  },
  {
    title: "Academic Excellence & Character Development",
    body: "We care about results and about the kind of people our students become.",
    icon: "target",
  },
  {
    title: "Smart Classes, Practical Labs & Co-curricular Activities",
    body: "Modern classrooms, hands-on labs, and a full range of activities beyond books.",
    icon: "spark",
  },
] as const;

/** Only facilities that appear in the school's own photo set are listed. */
export const facilities = [
  {
    name: "Library",
    image: "/photos/library-new.jpg",
    body: "A well-stocked reading room with reference books and student project work.",
  },
  {
    name: "Science Laboratories",
    image: "/photos/science-lab.png",
    body: "Practical labs where Science students run real experiments, not just read about them.",
  },
  {
    name: "Playground & Sports",
    image: "/photos/playground.png",
    body: "Open ground and courts for football, volleyball and daily physical activity.",
  },
  {
    name: "Volleyball Court",
    image: "/photos/volleyball.jpg",
    body: "A dedicated court for training, inter-house matches and competitions.",
  },
  {
    name: "Cafeteria",
    image: "/photos/canteen.jpg",
    body: "A clean canteen serving students and staff through the school day.",
  },
  {
    name: "Smart Classrooms",
    image: "/photos/smart-classroom.jpg",
    body: "Bright classrooms with smart boards for interactive, modern teaching.",
  },
] as const;

// The gallery used to live here as a static array. Photos are now stored in
// MySQL (see src/lib/gallery-data.ts) and managed from /admin/gallery — the
// files themselves still live under /public/photos (seeded ones) and
// /public/uploads/gallery (new admin uploads).

/** Short campus clips shown in the video showcase. */
export const videos = [
  { src: "/video/campus-1.mp4", label: "Around the Campus" },
  { src: "/video/campus-2.mp4", label: "A Day at New Horizon" },
] as const;

/**
 * Achievements — grounded in the school's own photos (an ISO certification
 * ceremony, SEE toppers being felicitated, daily assembly, eco activities).
 * Confirm the exact ISO standard/number and result figures before publishing.
 */
export const achievements = [
  {
    title: "ISO Certified",
    body: "Recognised with an ISO certification for its quality of education and management.",
    icon: "shield",
  },
  {
    title: "SEE Toppers",
    body: "Students regularly among the top performers, felicitated for outstanding SEE results.",
    icon: "target",
  },
  {
    title: "30+ Years of Trust",
    body: "Serving families in Tansen, Palpa since 2049 B.S. with a steady reputation.",
    icon: "book",
  },
  {
    title: "Beyond the Classroom",
    body: "Assembly, sports, eco days and cultural programs build discipline and character.",
    icon: "spark",
  },
] as const;

/**
 * News & highlights strip. The images below are real campus stand-ins — replace
 * each file (same path/name) with the matching event photo to update the site,
 * no code change needed. See PHOTOS.md for the mapping.
 */
export const highlightsNews = [
  {
    title: "Morning Assembly",
    caption: "Students gather each morning — the start of a disciplined school day.",
    image: "/photos/highlights/assembly.jpg",
  },
  {
    title: "ISO Certification",
    caption: "A proud milestone recognising New Horizon's commitment to quality.",
    image: "/photos/highlights/iso-certification.jpg",
  },
  {
    title: "Felicitating Our Toppers",
    caption: "Celebrating students who excelled in their board examinations.",
    image: "/photos/highlights/toppers.jpg",
  },
  {
    title: "Congratulations, Achievers!",
    caption: "The community comes together to honour our high achievers.",
    image: "/photos/highlights/congratulations.jpg",
  },
  {
    title: "Eco & Green Day",
    caption: "Younger students take part in fun, hands-on activities on campus.",
    image: "/photos/highlights/green-day.jpg",
  },
] as const;

// Notices used to live here as static placeholder data. They're now stored
// in MySQL and managed from /admin — see src/lib/notices-data.ts.

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
  { label: "Facilities", href: "/facilities" },
  { label: "Notices", href: "/notices" },
  { label: "Events", href: "/events" },
  { label: "Gallery", href: "/gallery" },
  { label: "Videos", href: "/videos" },
  { label: "Contact", href: "/contact" },
] as const;

export const SITE_URL = "https://www.newhorizon.edu.np";

/** `tel:` href with punctuation stripped. */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}

/**
 * Builds a wa.me link that opens WhatsApp with a message pre-filled — the
 * visitor still has to tap Send themselves. There's no free way to make a
 * website silently deliver a WhatsApp DM on the school's behalf without
 * Meta's paid, approval-gated WhatsApp Business API, so this is the
 * practical zero-cost approach used by most small business sites.
 */
export function whatsappHref(message: string) {
  return `https://wa.me/${school.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
