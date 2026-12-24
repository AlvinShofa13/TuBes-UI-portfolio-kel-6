/**
 * Content data for Azriel Sabiq's personal portfolio (/anggota/azriel).
 * Separated from components so text, links, and asset paths are easy to edit.
 *
 * NOTE:
 * - Do NOT include phone number here or render it on the page.
 * - SIDATA is an internal Kemenkeu system: never use real screenshots or data.
 */

export const azrielProfile = {
  name: 'Azriel Sabiq',
  firstName: 'Azriel',
  lastName: 'Sabiq',
  role: 'Data Analyst & System Developer',
  availability: 'Open to opportunities',
  location: 'Jakarta, Indonesia',
  university: 'Telkom University Jakarta',
  major: 'Information Systems',
  gpa: '3.61/4.00',
  heroPhoto: '/azriel/photo.png',
  heroPhotoAltSrc: '/azriel/photo-alt.png',
  heroPhotoAlt: 'Portrait cutout of Azriel Sabiq',
  heroPhotoAlterAlt: 'Masked emerald-hooded alter ego portrait of Azriel Sabiq',
  aboutPhoto: '/azriel/photo.png',
  aboutPhotoAltSrc: '/azriel/photo-alt.png',
  aboutPhotoAlt: 'Azriel Sabiq, Information Systems student at Telkom University Jakarta',
  cvUrl: '/azriel/cv.pdf',
  cvFilename: 'Azriel-Sabiq-CV.pdf',
  email: 'sbqazriel@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/azriel-sabiq-75481b385',
  githubUrl: '', // TODO: Confirm official GitHub URL before linking here
  summary:
    'Information Systems student at Telkom University Jakarta with hands-on experience as a Data Analyst Intern at the Ministry of Finance of the Republic of Indonesia. Skilled in translating business requirements into structured digital solutions through data analysis, database management, system modeling, and collaborative development.',
  aboutParagraphs: [
    'I am an Information Systems student at Telkom University Jakarta (GPA 3.61/4.00), based in Jakarta, Indonesia. My work sits at the intersection of data analysis, system design, and full-cycle software development.',
    'From migrating Excel workflows into structured MySQL databases with Python to modeling UML flows, designing Figma prototypes, and shipping web and mobile apps, I enjoy turning complex operational needs into clear, reliable tools.',
  ],
  highlights: [
    { label: 'Program', value: 'Information Systems' },
    { label: 'University', value: 'Telkom University Jakarta' },
    { label: 'GPA', value: '3.61 / 4.00' },
    { label: 'Location', value: 'Jakarta, Indonesia' },
  ],
  softSkills: [
    'Analytical Thinking',
    'Design Thinking',
    'Problem Solving',
    'Communication',
    'Teamwork & Collaboration',
    'Adaptability',
    'Attention to Detail',
  ],
};

export const azrielPrinciples = {
  eyebrow: 'My Principles',
  statement:
    'I turn business requirements into structured digital solutions through data analysis, system design, and collaborative development.',
  accentWords: ['structured', 'digital', 'solutions'],
  floatingTags: [
    { label: 'Data', tone: 'peach', position: 'left' },
    { label: 'System Analysis', tone: 'sky', position: 'top-right' },
    { label: 'Development', tone: 'mint', position: 'bottom-right' },
  ],
};

export const azrielTechStack = [
  { name: 'Python', icon: 'python', category: 'Language' },
  { name: 'SQL', icon: 'sql', category: 'Language' },
  { name: 'MySQL', icon: 'mysql', category: 'Database' },
  { name: 'PHP', icon: 'php', category: 'Language' },
  { name: 'Laravel', icon: 'laravel', category: 'Framework' },
  { name: 'Dart', icon: 'dart', category: 'Language' },
  { name: 'Flutter', icon: 'flutter', category: 'Framework' },
  { name: 'GitHub', icon: 'github', category: 'Tool' },
  { name: 'Docker', icon: 'docker', category: 'Tool' },
  { name: 'Jira', icon: 'jira', category: 'Tool' },
  { name: 'Figma', icon: 'figma', category: 'Design' },
  { name: 'Visual Paradigm', icon: 'visual-paradigm', category: 'Modeling' },
  { name: 'Microsoft Office', icon: 'office', category: 'Productivity' },
  { name: 'Canva', icon: 'canva', category: 'Design' },
];

export const azrielWorkflow = [
  {
    step: '01',
    title: 'Analyze',
    description:
      'Understand business goals, map user flows and UML diagrams, and audit existing data structures before writing code.',
    tone: 'peach',
  },
  {
    step: '02',
    title: 'Develop',
    description:
      'Build clean databases, Python migration pipelines, web/mobile features, and thoughtful UI prototypes with clear structure.',
    tone: 'sky',
  },
  {
    step: '03',
    title: 'Test & Deploy',
    description:
      'Validate functionality with stakeholders, conduct code audits and troubleshooting, and ship reliably with collaborative tracking.',
    tone: 'mint',
  },
];

export const azrielProjectFilters = ['All', 'Web', 'Mobile', 'Design'];

export const azrielProjects = [
  {
    id: 'sidata',
    slug: 'sidata',
    title: 'SIDATA',
    subtitle: 'Internal Data Management & Monitoring Platform',
    year: '2026',
    category: 'Web',
    role: 'Data Analyst Intern',
    organization: 'Inspektorat Jenderal Kemenkeu RI',
    image: '', // Internal system: intentionally no real screenshot. Uses illustrative dummy-data mockup.
    imageAlt: 'Illustrative mockup of the SIDATA monitoring dashboard using dummy data',
    mockupType: 'sidata',
    isConfidential: true,
    confidentialNote: 'Internal system — shown as an illustrative mockup with dummy data.',
    summary:
      'Centralized internal MySQL-based data management and monitoring platform at Kemenkeu, built to replace fragmented Excel workflows.',
    contributions: [
      'Excel-to-MySQL data migration workflows and data processing using Python',
      'Data dashboards and visualization tailored to organizational requirements',
      'Role-Based Access Control (RBAC) implementation',
      'System testing, troubleshooting, and Docker deployment support',
    ],
    techStack: ['Python', 'SQL', 'MySQL', 'RBAC', 'Docker'],
    repoUrl: '', // TODO: Private internal repository (keep empty unless public summary URL exists)
    demoUrl: '', // TODO: Internal system (no public demo URL)
  },
  {
    id: 'gymbro',
    slug: 'gymbro',
    title: 'GymBro',
    subtitle: 'Flutter Mobile App & Supplement Marketplace',
    year: '2025',
    category: 'Mobile',
    role: 'Flutter Developer',
    organization: 'Academic / Team Project',
    image: '/azriel/projects/gymbro.png',
    imageAlt: 'GymBro Flutter mobile application preview',
    mockupType: 'gymbro',
    isConfidential: false,
    summary:
      'A Flutter-based mobile application combining administration, a supplement marketplace, product discovery, and daily recommendations.',
    contributions: [
      'Full CRUD workflows, inventory management, and voucher system',
      'Product discovery, detail views, ratings & reviews, and favorites',
      'Media management features for product and content assets',
      'Task management, sprint planning, and progress tracking with Jira',
    ],
    techStack: ['Dart', 'Flutter', 'Jira'],
    repoUrl: '', // TODO: Add GymBro repository URL if public
    demoUrl: '', // TODO: Add GymBro demo/APK link if available
  },
  {
    id: 'bakti-monitoring',
    slug: 'bakti-monitoring',
    title: 'BAKTI Monitoring',
    subtitle: 'System Analysis & UI/UX Design',
    year: '2024',
    category: 'Design',
    role: 'System Analyst & UI/UX Designer',
    organization: 'Collaboration with Komdigi Representatives',
    image: '/azriel/projects/bakti-monitoring.png',
    imageAlt: 'BAKTI Monitoring system analysis and UI/UX prototype preview',
    mockupType: 'bakti',
    isConfidential: false,
    summary:
      'System analysis and UI/UX design for a community service monitoring application, focused on clear workflows and stakeholder alignment.',
    contributions: [
      'Analyzed business requirements and mapped end-to-end user flows',
      'Created interactive UI prototypes and structured UML diagrams',
      'Collaborated with Komdigi representatives to validate processes and designs',
    ],
    techStack: ['Figma', 'Visual Paradigm', 'UML', 'UI/UX'],
    repoUrl: '', // TODO: Add Figma prototype or documentation link if shareable
    demoUrl: '', // TODO: Add prototype preview link if shareable
  },
  {
    id: 'pinjampro',
    slug: 'pinjampro',
    title: 'PinjamPro',
    subtitle: 'Web-Based Equipment Borrowing System',
    year: '2024',
    category: 'Web',
    role: 'Web Application Developer',
    organization: 'Academic Project',
    image: '/azriel/projects/pinjampro.png',
    imageAlt: 'PinjamPro equipment borrowing web application preview',
    mockupType: 'pinjampro',
    isConfidential: false,
    summary:
      'Equipment borrowing web system built with Laravel, PHP, and MySQL covering requests, admin approvals, and real-time loan status tracking.',
    contributions: [
      'Implemented borrowing request flow, admin approval, and loan status tracking',
      'Modeled system workflows and UML diagrams in Visual Paradigm',
      'Designed database functionality in MySQL and UI layouts in Figma',
    ],
    techStack: ['Laravel', 'PHP', 'MySQL', 'Figma', 'Visual Paradigm'],
    repoUrl: '', // TODO: Add PinjamPro repository URL if public
    demoUrl: '', // TODO: Add PinjamPro demo URL if deployed
  },
];

export const azrielExperiences = [
  {
    id: 'kemenkeu-intern',
    role: 'Data Analyst Intern',
    organization: 'Inspektorat Jenderal Kemenkeu RI',
    location: 'Jakarta Pusat, Indonesia',
    period: 'Jun – Sep 2026',
    type: 'Internship',
    current: false,
    description:
      'Contributed to SIDATA (internal data management & monitoring platform) to modernize structured data processing and internal reporting workflows.',
    responsibilities: [
      'Developed Excel-to-MySQL data migration workflows and performed data processing with Python',
      'Built data dashboards, visualizations, and Role-Based Access Control (RBAC) features',
      'Conducted code audits, structural improvements, system testing, and troubleshooting',
      'Collaborated with mentors and team members on requirements analysis and continuous improvement',
    ],
    tags: ['Python', 'SQL', 'MySQL', 'RBAC', 'Dashboard', 'Testing'],
  },
  {
    id: 'himsi-creative',
    role: 'Deputy Head of Creative Media',
    organization: 'HIMSI Telkom University Jakarta',
    location: 'Jakarta, Indonesia',
    period: 'Present', // TODO: Add start month/year (CV shows "- Sekarang")
    type: 'Organization',
    current: true,
    description:
      'Lead digital media production, visual identity consistency, and documentation across programs of the Information Systems Student Association.',
    responsibilities: [
      'Coordinate production of digital media and publications for organizational programs',
      'Maintain visual identity across official social media content and organizational logos',
      'Develop visual designs for organizational merchandise and jackets',
      'Plan publication timelines in coordination with the Public Relations Division',
      'Lead photo and video documentation for organizational events and activities',
    ],
    tags: ['Creative Media', 'Visual Identity', 'Merchandise', 'Canva', 'Documentation'],
  },
  {
    id: 'lab-assistant',
    role: 'Laboratory Assistant',
    organization: 'Telkom University Jakarta',
    location: 'Jakarta, Indonesia',
    period: 'Academic Term', // TODO: Add exact laboratory assistant period
    type: 'Teaching',
    current: false,
    description:
      'Supported practicum sessions and guided students in core Information Systems computing and modeling courses.',
    responsibilities: [
      'Operating Systems — assisted practicum delivery and troubleshooting',
      'Analysis & Design of Information Systems — guided system modeling and UML exercises',
    ],
    tags: ['Operating Systems', 'System Analysis', 'UML'],
  },
];

export const azrielTodos = [
  'Add CV PDF file at frontend/public/azriel/cv.pdf',
  'Add project screenshots in frontend/public/azriel/projects/ (gymbro.png, bakti-monitoring.png, pinjampro.png) — keep SIDATA as dummy-data illustration',
  'Confirm public GitHub profile URL and optional public repo/demo/Figma links for GymBro, BAKTI Monitoring, and PinjamPro',
  'Fill exact start date for HIMSI Creative Media and exact period for Laboratory Assistant',
];
