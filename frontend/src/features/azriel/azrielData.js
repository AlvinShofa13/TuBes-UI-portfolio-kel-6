/**
 * Static UI copy, design assets, and display helpers for Azriel Sabiq's portfolio
 * (/anggota/azriel).
 *
 * NOTE: Profile, projects, experiences, and skills are NOT stored here anymore.
 * They are loaded from the backend/database through `/api/members/azriel`
 * (see `useMember('azriel')`). Only editorial section copy and local asset
 * paths that are not part of the database live in this file.
 *
 * - Do NOT include phone numbers here or render them on the page.
 */

export const azrielDesign = {
  defaultName: 'Azriel Sabiq',
  defaultRole: 'Data Analyst & System Developer',
  defaultAvailability: 'Open to opportunities',
  heroPhoto: '/azriel/photo.png',
  heroPhotoAltSrc: '/azriel/photo-alt.png',
  heroPhotoAlt: 'Portrait cutout of Azriel Sabiq',
  heroPhotoAlterAlt: 'Masked emerald-hooded alter ego portrait of Azriel Sabiq',
  aboutPhoto: '/azriel/photo.png',
  aboutPhotoAltSrc: '/azriel/photo-alt.png',
  aboutPhotoAlt: 'Azriel Sabiq, Information Systems student at Telkom University Jakarta',
  cvUrl: '/azriel/cv.pdf',
  cvFilename: 'Azriel-Sabiq-CV.pdf',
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

const TECH_ICON_RULES = [
  [/^python$/i, 'python'],
  [/^sql$/i, 'sql'],
  [/^mysql$/i, 'mysql'],
  [/^php$/i, 'php'],
  [/^laravel$/i, 'laravel'],
  [/^dart$/i, 'dart'],
  [/^flutter$/i, 'flutter'],
  [/^github$/i, 'github'],
  [/^docker$/i, 'docker'],
  [/^jira$/i, 'jira'],
  [/^figma$/i, 'figma'],
  [/^visual\s*paradigm$/i, 'visual-paradigm'],
  [/^microsoft\s*office$/i, 'office'],
  [/^canva$/i, 'canva'],
];

/**
 * Map a database skill name to one of the bundled SVG icons.
 * Returns an empty string when the icon is unknown (the component renders a monogram).
 */
export function resolveAzrielTechIcon(name) {
  const value = String(name || '').trim();
  if (!value) return '';
  const match = TECH_ICON_RULES.find(([pattern]) => pattern.test(value));
  return match ? match[1] : '';
}

/**
 * Group free-text project categories from the database into filter buckets.
 * E.g. "Web Development" -> "Web", "Mobile" -> "Mobile", "UI/UX Design" -> "Design".
 */
export function azrielProjectGroup(category) {
  const value = String(category || '').trim();
  const lower = value.toLowerCase();
  if (!lower) return 'Other';
  if (/(mobile|android|ios|flutter|react native)/.test(lower)) return 'Mobile';
  if (/(design|ui\/ux|prototype|figma|wireframe)/.test(lower)) return 'Design';
  if (/(web|frontend|front-end|backend|back-end|full-?stack|laravel|php)/.test(lower)) return 'Web';
  return value;
}
