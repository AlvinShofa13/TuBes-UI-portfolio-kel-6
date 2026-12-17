export interface Member {
  id: string
  name: string
  slug: string
  photo: string
  nim: string
  description: string
  skills: string[]
  projects: { title: string; description: string }[]
  socialLinks: { label: string; url: string }[]
  initials: string
}

export const members: Member[] = [
  {
    id: 'nandito',
    name: 'Nandito Maulana Yedikar',
    slug: 'nandito',
    photo: '/assets/members/nandito.jpg',
    nim: '102042300053',
    initials: 'NM',
    description: 'Placeholder — replace with a short personal description.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    projects: [{ title: 'Project A', description: 'Placeholder project description.' }],
    socialLinks: [{ label: 'GitHub', url: '#' }],
  },
  {
    id: 'ismiati',
    name: 'Ismiati Andini',
    slug: 'ismiati',
    photo: '/assets/members/ismiati.jpg',
    nim: '1020423000056',
    initials: 'IA',
    description: 'Placeholder — replace with a short personal description.',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
    projects: [{ title: 'Project A', description: 'Placeholder project description.' }],
    socialLinks: [{ label: 'GitHub', url: '#' }],
  },
  {
    id: 'azriel',
    name: 'Azriel Sabiq',
    slug: 'azriel',
    photo: '/assets/members/azriel.jpg',
    nim: '102042300059',
    initials: 'AS',
    description: 'Placeholder — replace with a short personal description.',
    skills: ['Node.js', 'Express', 'PostgreSQL', 'REST API'],
    projects: [{ title: 'Project A', description: 'Placeholder project description.' }],
    socialLinks: [{ label: 'GitHub', url: '#' }],
  },
  {
    id: 'ahmad-alvin',
    name: 'Ahmad Alvin Shofa',
    slug: 'ahmad-alvin',
    photo: '/assets/members/ahmad-alvin.jpg',
    nim: '102042330058',
    initials: 'AAS',
    description: 'Placeholder — replace with a short personal description.',
    skills: ['React', 'Node.js', 'MongoDB', 'Docker'],
    projects: [{ title: 'Project A', description: 'Placeholder project description.' }],
    socialLinks: [{ label: 'GitHub', url: '#' }],
  },
  {
    id: 'alif',
    name: 'Alif Mursalim',
    slug: 'alif',
    photo: '/assets/members/alif.jpg',
    nim: '102042300057',
    initials: 'AM',
    description: 'Fokus pada pengembangan bagian AI dalam proyek tim; pengembangan web umumnya dikerjakan oleh rekan satu tim.',
    skills: ['AI/ML', 'Python', 'TypeScript', 'Vue.js', 'Git'],
    projects: [
      { title: 'Capstone Percetakan', description: 'Kontribusi pada bagian AI; pengembangan web dikerjakan oleh teman satu tim.' },
      { title: 'Car Rent', description: 'Proyek web (HTML) — lihat repositori GitHub.' },
    ],
    socialLinks: [{ label: 'GitHub', url: 'https://github.com/Lipp12' }],
  },
]