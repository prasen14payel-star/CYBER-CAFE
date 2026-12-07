export type CvTemplateId =
  | 'classic-indian'
  | 'modern-executive'
  | 'minimalist-ats'
  | 'creative-accent'
  | 'fresher-smart'
  | 'elegant-monochrome';

export type CvAccentThemeId = 'navy' | 'emerald' | 'maroon' | 'charcoal' | 'teal';

export interface AccentThemeConfig {
  id: CvAccentThemeId;
  label: string;
  swatchHex: string;
  primaryHex: string;
  accentHex: string;
  gradientCss: string;
  softBg: string;
  softBorder: string;
  pillText: string;
}

export const CV_ACCENT_THEMES: AccentThemeConfig[] = [
  {
    id: 'navy',
    label: 'Navy Blue',
    swatchHex: '#1d4ed8',
    primaryHex: '#0f172a',
    accentHex: '#1d4ed8',
    gradientCss: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)',
    softBg: '#eff6ff',
    softBorder: '#bfdbfe',
    pillText: '#1e3a8a',
  },
  {
    id: 'emerald',
    label: 'Deep Emerald',
    swatchHex: '#059669',
    primaryHex: '#064e3b',
    accentHex: '#059669',
    gradientCss: 'linear-gradient(135deg, #064e3b 0%, #0d9488 100%)',
    softBg: '#ecfdf5',
    softBorder: '#a7f3d0',
    pillText: '#065f46',
  },
  {
    id: 'maroon',
    label: 'Royal Maroon',
    swatchHex: '#9f1239',
    primaryHex: '#4c0519',
    accentHex: '#9f1239',
    gradientCss: 'linear-gradient(135deg, #4c0519 0%, #be123c 100%)',
    softBg: '#fff1f2',
    softBorder: '#fecdd3',
    pillText: '#881337',
  },
  {
    id: 'charcoal',
    label: 'Slate Charcoal',
    swatchHex: '#334155',
    primaryHex: '#1e293b',
    accentHex: '#334155',
    gradientCss: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
    softBg: '#f8fafc',
    softBorder: '#cbd5e1',
    pillText: '#1e293b',
  },
  {
    id: 'teal',
    label: 'Rich Teal',
    swatchHex: '#0d9488',
    primaryHex: '#134e4a',
    accentHex: '#0d9488',
    gradientCss: 'linear-gradient(135deg, #134e4a 0%, #0891b2 100%)',
    softBg: '#f0fdfa',
    softBorder: '#99f6e4',
    pillText: '#115e59',
  },
];

export function getAccentTheme(id: CvAccentThemeId | undefined): AccentThemeConfig {
  return CV_ACCENT_THEMES.find((t) => t.id === id) ?? CV_ACCENT_THEMES[0];
}

export interface TemplateMeta {
  id: CvTemplateId;
  name: string;
  tagline: string;
  bestFor: string;
}

export const CV_TEMPLATES: TemplateMeta[] = [
  {
    id: 'classic-indian',
    name: 'Classic Indian Job Bio-Data',
    tagline: 'Double-bordered formal frame, bold BIO-DATA banner & top-right photo table',
    bestFor: 'Local / private jobs & govt verification',
  },
  {
    id: 'modern-executive',
    name: 'Modern Corporate Executive',
    tagline: '35% dark sidebar with circular photo, contact icons & skill progress bars',
    bestFor: 'Corporate offices, sales & management',
  },
  {
    id: 'minimalist-ats',
    name: 'Minimalist ATS-Friendly',
    tagline: 'Pure white editorial layout with bold uppercase headings & full-width rules',
    bestFor: 'Online job portals, MNCs & ATS screening',
  },
  {
    id: 'creative-accent',
    name: 'Creative Accent Pro',
    tagline: 'Gradient header banner, overlapping circular photo & pill skill badges',
    bestFor: 'Digital media, IT, design & startups',
  },
  {
    id: 'fresher-smart',
    name: 'Fresher / Graduate Smart CV',
    tagline: 'Accent header strip, Career Objective callout, Education table & Skills grid',
    bestFor: 'College graduates, freshers & trainees',
  },
  {
    id: 'elegant-monochrome',
    name: 'Elegant Monochrome Formal',
    tagline: 'Classic serif headings, warm ivory tint, double-rule dividers & formal box',
    bestFor: 'Teaching, banking & formal applications',
  },
];

export interface EducationRow {
  id: string;
  exam: string;
  board: string;
  year: string;
  percentage: string;
}

export interface ExperienceRow {
  id: string;
  company: string;
  position: string;
  period: string;
  responsibilities: string;
}

export interface LanguageEntry {
  name: string;
  selected: boolean;
  read: boolean;
  write: boolean;
  speak: boolean;
}

export interface CvSectionToggles {
  personal: boolean;
  education: boolean;
  experience: boolean;
  skills: boolean;
  languages: boolean;
  additional: boolean;
  declaration: boolean;
}

export interface CvData {
  templateId: CvTemplateId;
  accentTheme: CvAccentThemeId;
  sections: CvSectionToggles;

  // Section 1: Personal Details
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  autoIncludeAge: boolean;
  gender: string;
  maritalStatus: string;
  nationality: string;
  religion: string;
  address: string;
  mobile: string;
  email: string;
  photoDataUrl: string | null;
  photoShape: 'square' | 'circle';

  // Section 2: Education
  education: EducationRow[];

  // Section 3: Experience
  isFresher: boolean;
  experience: ExperienceRow[];

  // Section 4: Skills
  skills: string[];

  // Section 5: Languages
  languages: LanguageEntry[];
  otherLanguages: string;

  // Section 6: Additional Details
  careerObjective: string;
  hobbies: string;
  strengths: string;
  achievements: string;
  trainingCertificates: string;

  // Section 7: Declaration
  declarationText: string;
  declarationDate: string;
  declarationPlace: string;
  signatureDataUrl: string | null;
  typedSignature: string;
}

export const QUICK_SKILLS = [
  'Computer Knowledge',
  'MS Word',
  'MS Excel',
  'PowerPoint',
  'Communication Skills',
  'Typing',
  'Tally',
  'Internet / Online Work',
];

export const EDUCATION_LEVEL_PRESETS = [
  'মাধ্যমিক / 10th',
  'উচ্চমাধ্যমিক / 12th',
  'Graduation',
  'Post Graduation',
  'অন্যান্য কোর্স / Diploma',
];

export const OBJECTIVE_PRESETS = [
  {
    label: 'Fresher (General)',
    text: 'To secure a responsible career opportunity in a reputable organization where I can utilize my educational background, computer proficiency, and dedication while continuously learning and contributing to team success.',
  },
  {
    label: 'Office / Computer Operator',
    text: 'Seeking an Office Assistant or Computer Operator role where my skills in MS Office, Tally, data entry, and online portal operations can streamline daily administrative workflows accurately.',
  },
  {
    label: 'Experienced Professional',
    text: 'Results-driven professional seeking a challenging position to leverage my hands-on industry experience, problem-solving skills, and operational discipline to drive measurable organizational growth.',
  },
  {
    label: 'Banking / Customer Support',
    text: 'Detail-oriented graduate aiming to build a career in customer service and banking operations by delivering accurate documentation, strong communication, and reliable client support.',
  },
];

export const ADDITIONAL_SAMPLE_TEXTS = {
  hobbies: 'Reading books, Exploring new computer tools, Listening to music',
  strengths: 'Quick learner, Punctual, Honest, Strong teamwork & adaptability',
  achievements: '100% attendance recognition in computer training; organized college cultural/tech events',
  trainingCertificates: 'Diploma in Computer Application (DCA) — JIT Computer Training Institute',
};

export const DEFAULT_DECLARATION =
  'I hereby declare that all the statements and information furnished above are true, complete, and correct to the best of my knowledge and belief.';

// Crisp inline SVG portrait avatar so template previews never depend on external image hosts
export const SAMPLE_AVATAR_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 190">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e2e8f0"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
      </defs>
      <rect width="160" height="190" fill="url(#bg)"/>
      <path d="M22 190c4-38 28-58 58-58s54 20 58 58H22z" fill="#1e293b"/>
      <path d="M62 132l18 22 18-22" fill="#f8fafc"/>
      <path d="M74 148l6 42 6-42" fill="#0284c7"/>
      <rect x="67" y="106" width="26" height="30" rx="10" fill="#e6b89c"/>
      <ellipse cx="80" cy="76" rx="33" ry="39" fill="#f1c6aa"/>
      <path d="M47 72c0-24 14-39 34-39 20 0 33 14 33 38-6-12-16-18-33-18-17 0-28 7-34 19z" fill="#0f172a"/>
      <circle cx="67" cy="77" r="3" fill="#0f172a"/>
      <circle cx="93" cy="77" r="3" fill="#0f172a"/>
      <path d="M71 95c5 4 13 4 18 0" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`
  );

export function createSampleCvData(
  templateId: CvTemplateId,
  accentTheme: CvAccentThemeId = 'navy'
): CvData {
  return {
    templateId,
    accentTheme,
    sections: {
      personal: true,
      education: true,
      experience: true,
      skills: true,
      languages: true,
      additional: true,
      declaration: true,
    },
    fullName: 'ARJUN CHATTERJEE',
    fatherName: 'Subhash Chatterjee',
    motherName: 'Ananya Chatterjee',
    dob: '2001-05-14',
    autoIncludeAge: true,
    gender: 'Male',
    maritalStatus: 'Unmarried',
    nationality: 'Indian',
    religion: '',
    address: '14/B Station Road, Barasat, North 24 Parganas, West Bengal - 700124',
    mobile: '+91 98765 43210',
    email: 'arjun.chatterjee@email.com',
    photoDataUrl: SAMPLE_AVATAR_DATA_URL,
    photoShape: templateId === 'creative-accent' || templateId === 'modern-executive' ? 'circle' : 'square',
    education: [
      { id: 's-1', exam: 'B.Com (Honours)', board: 'West Bengal State University', year: '2022', percentage: '76.4%' },
      { id: 's-2', exam: 'উচ্চমাধ্যমিক / 12th', board: 'WBCHSE', year: '2019', percentage: '81.2%' },
      { id: 's-3', exam: 'মাধ্যমিক / 10th', board: 'WBBSE', year: '2017', percentage: '84.0%' },
    ],
    isFresher: false,
    experience: [
      {
        id: 'exp-1',
        company: 'Bengal Digital Services Pvt. Ltd.',
        position: 'Senior Office & Accounts Executive',
        period: '2023 – Present',
        responsibilities:
          'Managed GST billing in Tally Prime, daily Excel MIS reports, client correspondence, and online portal documentation.',
      },
      {
        id: 'exp-2',
        company: 'Eastern Data Solutions',
        position: 'Junior Computer Operator',
        period: '2022 – 2023',
        responsibilities:
          'Handled high-accuracy data processing, official form submissions, and digital archive management.',
      },
    ],
    skills: ['Computer Knowledge', 'MS Excel', 'MS Word', 'Tally', 'Typing', 'Communication Skills'],
    languages: [
      { name: 'Bengali', selected: true, read: true, write: true, speak: true },
      { name: 'English', selected: true, read: true, write: true, speak: true },
      { name: 'Hindi', selected: true, read: false, write: false, speak: true },
    ],
    otherLanguages: '',
    careerObjective:
      'Detail-oriented commerce graduate with 2+ years of hands-on office automation and Tally experience seeking a responsible administrative or executive role.',
    hobbies: 'Tech learning, Chess, Reading',
    strengths: 'Punctuality, Analytical accuracy, Teamwork',
    achievements: 'Star Performer Award (2024) for zero-error monthly MIS submissions',
    trainingCertificates: 'Diploma in Computer Application (DCA) — JIT Computer Training Institute',
    declarationText: DEFAULT_DECLARATION,
    declarationDate: '2026-12-06',
    declarationPlace: 'Barasat, West Bengal',
    signatureDataUrl: null,
    typedSignature: 'Arjun Chatterjee',
  };
}

export function calculateExactAge(dobStr: string, cutoffStr: string) {
  if (!dobStr || !cutoffStr) return null;
  const dob = new Date(`${dobStr}T00:00:00`);
  const cutoff = new Date(`${cutoffStr}T00:00:00`);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(cutoff.getTime()) || cutoff < dob) {
    return null;
  }

  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor((cutoff.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays };
}

export function createInitialCvData(todayIso: string): CvData {
  return {
    templateId: 'classic-indian',
    accentTheme: 'navy',
    sections: {
      personal: true,
      education: true,
      experience: false,
      skills: true,
      languages: true,
      additional: true,
      declaration: true,
    },
    fullName: '',
    fatherName: '',
    motherName: '',
    dob: '',
    autoIncludeAge: true,
    gender: '',
    maritalStatus: '',
    nationality: 'Indian',
    religion: '',
    address: '',
    mobile: '',
    email: '',
    photoDataUrl: null,
    photoShape: 'square',
    education: [
      { id: 'edu-1', exam: 'মাধ্যমিক / 10th', board: '', year: '', percentage: '' },
      { id: 'edu-2', exam: 'উচ্চমাধ্যমিক / 12th', board: '', year: '', percentage: '' },
    ],
    isFresher: true,
    experience: [],
    skills: ['Computer Knowledge', 'MS Word', 'MS Excel'],
    languages: [
      { name: 'Bengali', selected: true, read: true, write: true, speak: true },
      { name: 'Hindi', selected: true, read: false, write: false, speak: true },
      { name: 'English', selected: true, read: true, write: true, speak: true },
    ],
    otherLanguages: '',
    careerObjective: '',
    hobbies: '',
    strengths: '',
    achievements: '',
    trainingCertificates: '',
    declarationText: DEFAULT_DECLARATION,
    declarationDate: todayIso,
    declarationPlace: '',
    signatureDataUrl: null,
    typedSignature: '',
  };
}
