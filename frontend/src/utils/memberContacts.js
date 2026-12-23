/**
 * Normalisasi tautan kontak anggota (email, GitHub, LinkedIn) dari data
 * backend, baik yang berasal dari `contacts` maupun `socialLinks`.
 * Bila URL profil LinkedIn belum diisi, gunakan tautan pencarian LinkedIn
 * berdasarkan nama anggota agar tautan tetap dapat diklik.
 */
export function buildLinkedinSearchUrl(name) {
  const keyword = String(name || '').trim();
  if (!keyword) return '';
  return `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(keyword)}`;
}

export function buildMemberContactLinks(member) {
  const contacts = member?.contacts || {};
  const socialLinks = Array.isArray(member?.socialLinks) ? member.socialLinks : [];

  const findSocialUrl = (label) => {
    const match = socialLinks.find(
      (item) => String(item?.label || '').toLowerCase() === label && item?.url
    );
    return match?.url || '';
  };

  const rawEmail = contacts.email || findSocialUrl('email');
  const emailUrl = rawEmail
    ? rawEmail.startsWith('mailto:')
      ? rawEmail
      : `mailto:${rawEmail}`
    : '';
  const githubUrl = contacts.githubUrl || contacts.github || findSocialUrl('github');
  const linkedinUrl =
    contacts.linkedinUrl ||
    contacts.linkedin ||
    findSocialUrl('linkedin') ||
    buildLinkedinSearchUrl(member?.fullName || member?.name);

  return [
    { key: 'email', label: 'Email', url: emailUrl },
    { key: 'github', label: 'GitHub', url: githubUrl || '' },
    { key: 'linkedin', label: 'LinkedIn', url: linkedinUrl || '' },
  ];
}
