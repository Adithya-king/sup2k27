import { applyOfficialDepartment, OFFICIAL_DEPARTMENTS } from './officialEvents.ts';
import { engineeringDepartmentsData, type DepartmentItem } from './engineeringDepartments.ts';

export type SchoolId = 'engineering' | 'science' | 'management' | 'arts-commerce' | 'law';

export interface SchoolFilterTab {
  id: string;
  label: string;
  matchIds?: string[];
}

export interface SchoolPageConfig {
  id: SchoolId;
  name: string;
  shortName: string;
  route: string;
  searchPlaceholder: string;
  filterTabs: SchoolFilterTab[];
  departments: DepartmentItem[];
}

export const scienceDepartmentsData: DepartmentItem[] = ([
  {
    id: 'mca',
    name: 'Master of Computer Applications',
    code: 'MCA',
    japaneseName: '計算機応用学科',
    alphabeticalOrder: 1,
    domain: 'Enterprise Software & Cloud Engineering',
    themeColor: '#3a9fe8',
    tagline: 'Enterprise Software Architectures, Databases & Distributed Cloud Platforms',
    description:
      'Postgraduate specialization in full-stack software architecture, scalable relational & NoSQL databases, cloud-native microservices, and enterprise engineering.',
    flagshipLab: 'MCA Enterprise Software & Cloud Center',
    totalPrizePool: '₹60,000',
    studentStrength: '240+ Students',
    facultyMentor: 'Dr. R. Subba Rao, Ph.D.',
    studentLead: {
      name: 'K. Sai Kiran',
      phone: '+91 98485 11209',
      email: 'mca.supragna2k27@vrsiddhartha.ac.in',
    },
    events: OFFICIAL_DEPARTMENTS["mca"].events,
  },
  {
    id: 'bsc-cs',
    name: 'B.Sc (Honours) Computer Science',
    code: 'B.Sc CS',
    japaneseName: '数理情報学科',
    alphabeticalOrder: 2,
    domain: 'Statistical Computing & Algorithmic Sciences',
    themeColor: '#2980b9',
    tagline: 'Empirical Reasoning, Algorithmic Precision & Computational Science',
    description:
      'Undergraduate honours program uniting core computer science, data analytics, mathematical modeling, and computational problem solving.',
    flagshipLab: 'Honours Computational & Data Analytics Studio',
    totalPrizePool: '₹45,000',
    studentStrength: '300+ Students',
    facultyMentor: 'Dr. P. Vijaya Lakshmi, Ph.D.',
    studentLead: {
      name: 'N. Rishitha',
      phone: '+91 97044 65210',
      email: 'bsccs.supragna2k27@vrsiddhartha.ac.in',
    },
    events: OFFICIAL_DEPARTMENTS["bsc-cs"].events,
  },
] satisfies DepartmentItem[]).map(applyOfficialDepartment);

export const managementDepartmentsData: DepartmentItem[] = ([
  {
    id: 'mba',
    name: 'Business Administration',
    code: 'MBA',
    japaneseName: '経営学科',
    alphabeticalOrder: 1,
    domain: 'Executive Strategy, Finance & Entrepreneurship',
    themeColor: '#b23ae8',
    tagline: 'Executive Leadership, Venture Strategy, Capital Markets & Brand Craft',
    description:
      'Cultivating strategic business leaders through crisis management simulations, venture capital pitch arenas, live equity trading, and brand strategy battles.',
    flagshipLab: 'MBA Executive Boardroom & Bloomberg Analytics Terminal',
    totalPrizePool: '₹1,15,000',
    studentStrength: '360+ Students',
    facultyMentor: 'Dr. M. Rajeshwari, Ph.D.',
    studentLead: {
      name: 'S. Abhiram Verma',
      phone: '+91 98482 33190',
      email: 'mba.supragna2k27@vrsiddhartha.ac.in',
    },
    events: OFFICIAL_DEPARTMENTS["mba"].events,
  },
] satisfies DepartmentItem[]).map(applyOfficialDepartment);

export const artsCommerceDepartmentsData: DepartmentItem[] = ([
  {
    id: 'arts-commerce-dept',
    name: 'Arts & Commerce',
    code: 'A&C',
    japaneseName: '文学・商業学科',
    alphabeticalOrder: 1,
    domain: 'Performing Arts, Literature, Media & Forensic Commerce',
    themeColor: '#e83a7a',
    tagline: 'Cultural Brilliance, Visual Journalism, Parliamentary Debate & Auditing',
    description:
      'Celebrating artistic mastery, stage drama, cinema, parliamentary rhetoric, forensic accounting, and economic discourse across cultural and commerce stages.',
    flagshipLab: 'Main Amphitheatre, Cinema Hall & Commerce Audit Studio',
    totalPrizePool: '₹1,53,000',
    studentStrength: '520+ Students',
    facultyMentor: 'Dr. L. Padmavathi, Ph.D.',
    studentLead: {
      name: 'N. Ananya Sharma',
      phone: '+91 98490 77812',
      email: 'artscommerce.supragna2k27@vrsiddhartha.ac.in',
    },
    events: OFFICIAL_DEPARTMENTS["arts-commerce-dept"].events,
  },
] satisfies DepartmentItem[]).map(applyOfficialDepartment);

export const lawDepartmentsData: DepartmentItem[] = ([
  {
    id: 'law-dept',
    name: 'Department of Law',
    code: 'LAW',
    japaneseName: '法学科',
    alphabeticalOrder: 1,
    domain: 'Constitutional Advocacy, Arbitration & Cyber Forensics',
    themeColor: '#48c774',
    tagline: 'Justice, Appellate Advocacy, Commercial Arbitration & Forensic Law',
    description:
      'Training sharp legal minds through appellate moot courts before esteemed jurists, commercial client counseling, constitutional quizzes, and forensic crime scene deduction.',
    flagshipLab: 'Moot Court Hall, Arbitration Chamber & Forensics Simulation Lab',
    totalPrizePool: '₹1,00,000',
    studentStrength: '340+ Students',
    facultyMentor: 'Dr. K. Suryanarayana, LL.D.',
    studentLead: {
      name: 'A. Pradyumna Rao',
      phone: '+91 98489 44120',
      email: 'law.supragna2k27@vrsiddhartha.ac.in',
    },
    events: OFFICIAL_DEPARTMENTS["law-dept"].events,
  },
] satisfies DepartmentItem[]).map(applyOfficialDepartment);

export const schoolsConfigMap: Record<SchoolId, SchoolPageConfig> = {
  engineering: {
    id: 'engineering',
    name: 'School of Engineering',
    shortName: 'Engineering',
    route: '/engineering',
    searchPlaceholder: 'Search engineering departments or competitions...',
    filterTabs: [
      { id: 'all', label: 'All Departments (7)' },
      { id: 'software', label: 'Computing & AI (AI, CSE)', matchIds: ['ai', 'cse'] },
      { id: 'circuits', label: 'Circuits & Instrumentation (ECE, EEE, EIE)', matchIds: ['ece', 'eee', 'eie'] },
      { id: 'core', label: 'Core Infrastructure (CE, ME)', matchIds: ['ce', 'me'] },
    ],
    departments: engineeringDepartmentsData,
  },
  science: {
    id: 'science',
    name: 'School of Science',
    shortName: 'Science',
    route: '/science',
    searchPlaceholder: 'Search science departments or competitions...',
    filterTabs: [
      { id: 'all', label: 'All Departments (2)' },
      { id: 'pg', label: 'Postgraduate (MCA)', matchIds: ['mca'] },
      { id: 'ug', label: 'Undergraduate (B.Sc Honours)', matchIds: ['bsc-cs'] },
    ],
    departments: scienceDepartmentsData,
  },
  management: {
    id: 'management',
    name: 'School of Management',
    shortName: 'Management',
    route: '/management',
    searchPlaceholder: 'Search management programs or competitions...',
    filterTabs: [{ id: 'all', label: 'All Departments (1)' }],
    departments: managementDepartmentsData,
  },
  'arts-commerce': {
    id: 'arts-commerce',
    name: 'School of Arts & Commerce',
    shortName: 'Arts & Commerce',
    route: '/arts-commerce',
    searchPlaceholder: 'Search arts & commerce events or competitions...',
    filterTabs: [{ id: 'all', label: 'All Departments (1)' }],
    departments: artsCommerceDepartmentsData,
  },
  law: {
    id: 'law',
    name: 'School of Law',
    shortName: 'Law',
    route: '/law',
    searchPlaceholder: 'Search law competitions or legal events...',
    filterTabs: [{ id: 'all', label: 'All Departments (1)' }],
    departments: lawDepartmentsData,
  },
};

export const schoolNavigationList: { id: SchoolId; name: string; shortName: string; route: string }[] = [
  { id: 'engineering', name: 'School of Engineering', shortName: 'Engineering', route: '/engineering' },
  { id: 'science', name: 'School of Science', shortName: 'Science', route: '/science' },
  { id: 'management', name: 'School of Management', shortName: 'Management', route: '/management' },
  { id: 'arts-commerce', name: 'School of Arts & Commerce', shortName: 'Arts & Commerce', route: '/arts-commerce' },
  { id: 'law', name: 'School of Law', shortName: 'Law', route: '/law' },
];
