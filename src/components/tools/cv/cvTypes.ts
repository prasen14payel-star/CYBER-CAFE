export type CvTemplateId =
  | 'classic-indian'
  | 'modern-executive'
  | 'minimalist-ats'
  | 'creative-accent'
  | 'fresher-smart'
  | 'elegant-monochrome';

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
    tagline: 'Clean bordered table layout with top-right Passport Photo',
    bestFor: 'Local / private jobs & govt document verification',
  },
  {
    id: 'modern-executive',
    name: 'Modern Corporate Executive',
    tagline: 'Two-column layout with navy/slate sidebar for photo & skills',
    bestFor: 'Corporate offices, sales, management & private firms',
  },
  {
    id: 'minimalist-ats',
    name: 'Minimalist ATS-Friendly',
    tagline: 'Clean typography, crisp dividers & high scannability',
    bestFor: 'Online job portals, MNCs & ATS screening',
  },
  {
    id: 'creative-accent',
    name: 'Creative Accent Pro',
    tagline: 'Emerald/cyan header banner with circular photo frame & skill tags',
    bestFor: 'Digital media, IT, design & modern startups',
  },
  {
    id: 'fresher-smart',
    name: 'Fresher / Graduate Smart CV',
    tagline: 'Highlights Career Objective, Education table & Computer Skills',
    bestFor: 'College graduates, freshers & computer trainees',
  },
  {
    id: 'elegant-monochrome',
    name: 'Elegant Monochrome Formal',
    tagline: 'Traditional serif formal layout with signature & declaration box',
    bestFor: 'Teaching, banking, administration & formal applications',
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
