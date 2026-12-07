export interface ServiceTask {
  id: string;
  title: string;
  description: string;
  officialUrl: string;
  officialDomain: string;
  requiredDocs: string[];
  queryHint: string;
}

export interface ServiceCategory {
  id: string;
  title: string;
  shortDesc: string;
  accentColor: 'cyan' | 'emerald' | 'sky' | 'amber' | 'teal' | 'indigo' | 'violet';
  iconName:
    | 'Vote'
    | 'Fingerprint'
    | 'CreditCard'
    | 'MapPin'
    | 'HeartHandshake'
    | 'Car'
    | 'Landmark';
  tasks: ServiceTask[];
}

export interface RateItem {
  service: string;
  unit: string;
  rate: string;
  notes: string;
}

export interface CollegeItem {
  id: string;
  name: string;
  city: string;
  type: string;
  affiliatedTo: string;
  officialWebsite: string;
  admissionPortal: string;
  feesOrLoginPortal: string;
  verifiedDomain: string;
  summary: string;
}

export interface GovtJobItem {
  id: string;
  title: string;
  organization: string;
  category: string;
  vacancies: string;
  lastDate: string;
  qualification: string;
  photoSpec: string;
  signatureSpec: string;
  officialApplyUrl: string;
  officialDomain: string;
  summary: string;
}

export interface GovtSchemeItem {
  id: string;
  name: string;
  department: string;
  scope: 'West Bengal' | 'Central Govt';
  benefit: string;
  eligibility: string;
  documents: string[];
  officialApplyUrl: string;
  officialDomain: string;
}

export interface VerifiedLinkResponse {
  verifiedUrl: string;
  domain: string;
  title: string;
  summary: string;
  requiredDocuments: string[];
  officialSources: { title: string; url: string; domain: string }[];
  status: 'verified' | 'fallback';
  verifiedAt: string;
}

export type SmartToolId =
  | 'photo-resizer'
  | 'signature-crop'
  | 'passport-sheet'
  | 'img-to-pdf'
  | 'pdf-compressor'
  | 'pdf-merge-split'
  | 'id-card-merger'
  | 'age-biodata'
  | 'bg-remove';
