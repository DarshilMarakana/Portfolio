// ============================================================
//  Darshil Marakana - portfolio content.
//  Everything the site shows lives here. Edit freely.
// ============================================================

import { Github, Linkedin, Mail } from 'lucide-react'

export const profile = {
  name: 'Darshil Marakana',
  firstName: 'Darshil',
  lastName: 'Marakana',
  // Rotating roles shown in the hero (typewriter)
  roles: ['Embedded GUI Developer', 'Frontend Developer', 'React Engineer', 'Problem Solver'],
  kicker: 'Embedded GUI Developer',
  tagline:
    'I build embedded GUIs and web apps - from network-switch management consoles to live learning platforms - and like owning a product from the first commit to the last detail.',
  location: 'India',
  availability: 'Embedded GUI Developer @ Zen Exim Pvt Ltd',
  email: 'marakanadarshil@gmail.com',
  resumeUrl: '#', // drop a resume.pdf in /public and link it here
  avatar: '',
}

export const about = {
  heading: 'An engineer who sweats the details.',
  paragraphs: [
    'I’m an embedded GUI developer at Zen Exim Pvt Ltd, where I build the interface for network switches - turning low-level hardware into clean, usable management consoles.',
    'Outside the day job I build web apps end to end: a learning platform with live classes, a fantasy-cricket tournament app, and more. I like taking a product from the first commit all the way to the last detail.',
    'I care about performance, clarity, and the small things that make software feel considered rather than assembled.',
  ],
  highlights: [
    'Embedded & web GUI development',
    'Clean, maintainable code',
    'Comfortable across the stack',
    'Fast learner, ships often',
  ],
}

export const stats = [
  { value: 2, suffix: '+', label: 'Years building' },
  { value: 5, suffix: '+', label: 'Projects shipped' },
  { value: 12, suffix: '+', label: 'Technologies' },
  { value: 100, suffix: '%', label: 'Craft' },
]

export const skills = [
  {
    category: 'Frontend',
    items: [
      { name: 'React', level: 90 },
      { name: 'JavaScript', level: 90 },
      { name: 'HTML & CSS', level: 92 },
      { name: 'Tailwind CSS', level: 88 },
      { name: 'Three.js / R3F', level: 70 },
    ],
  },
  {
    category: 'GUI & Backend',
    items: [
      { name: 'Embedded GUI', level: 85 },
      { name: 'Node.js', level: 80 },
      { name: 'REST APIs', level: 84 },
      { name: 'WebRTC / Real-time', level: 72 },
    ],
  },
  {
    category: 'Tools',
    items: [
      { name: 'Git & GitHub', level: 90 },
      { name: 'Linux', level: 78 },
      { name: 'Firebase', level: 76 },
      { name: 'Databases (SQL/NoSQL)', level: 75 },
    ],
  },
]

// `featured: true` gets the large treatment in the Projects stage.
export const projects = [
  {
    title: 'Aether Learn',
    year: '2024',
    role: 'Full-Stack',
    description:
      'A learning-management platform inspired by Google Classroom - create and join classes, manage coursework, and run live video meetings (Classroom + Meet in one app).',
    tags: ['React', 'LMS', 'WebRTC', 'Real-time'],
    image: '',
    links: { live: '#', github: 'https://github.com/DarshilMarakana' },
    featured: true,
  },
  {
    title: 'SecureView',
    year: '2024',
    role: 'Solo',
    description:
      'A security-focused viewing application. (Tell me one line about what it does and I’ll refine this.)',
    tags: ['App', 'Security'],
    image: '',
    links: { live: '#', github: 'https://github.com/DarshilMarakana' },
    featured: false,
  },
  {
    title: 'Crick Fantasy',
    year: '2023',
    role: 'Full-Stack',
    description:
      'A fantasy-cricket app for local and university tournaments - set up tournaments, build teams, and live-score matches.',
    tags: ['React', 'Fantasy Sports', 'Live Scoring'],
    image: '',
    links: { live: '#', github: 'https://github.com/DarshilMarakana' },
    featured: false,
  },
  {
    title: 'Switch Management GUI',
    year: '2025',
    role: 'Embedded GUI Developer · Zen Exim',
    description:
      'The management GUI for an enterprise network switch - ports, VLANs, diagnostics and live configuration in a responsive console. Built at Zen Exim Pvt Ltd.',
    tags: ['Embedded', 'GUI', 'Web'],
    image: '',
    links: { live: '#', github: '#' },
    featured: false,
  },
]

// newest first. type: 'work' | 'education'
export const timeline = [
  {
    type: 'work',
    role: 'Embedded GUI Developer',
    org: 'Zen Exim Pvt Ltd',
    period: 'Sep 2025 - Present',
    description:
      'Building the GUI for network switches - embedded, responsive management interfaces. More on my LinkedIn.',
  },
  {
    type: 'work',
    role: 'Developer Intern',
    org: 'Codetech Solutions Pvt Ltd',
    period: 'Apr 2025',
    description: 'Software development internship - hands-on work building and shipping features.',
  },
  {
    type: 'work',
    role: 'Freelance Developer',
    org: 'Self-employed',
    period: '2024 - 2025',
    description:
      'A year of freelance - building web apps end to end for clients, from first idea to delivery.',
  },
  {
    type: 'work',
    role: 'Developer Intern',
    org: 'Weeteck Solutions Pvt Ltd',
    period: 'Apr - May 2024',
    description: 'Software development internship - my first hands-on industry experience.',
  },
  {
    type: 'education',
    role: 'B.Tech - Computer Engineering',
    org: 'University',
    period: '2022 - 2026',
    description:
      'Computer engineering - web & embedded development. Department Cultural Head, Management Head, and Class Representative, where my management and people skills took shape. (Add your real degree & college.)',
  },
]

// Only the links you actually gave me.
export const socials = [
  { name: 'GitHub', url: 'https://github.com/DarshilMarakana', icon: Github },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/darshil-marakana-894953255', icon: Linkedin },
  { name: 'Email', url: 'mailto:marakanadarshil@gmail.com', icon: Mail },
]

export const resume = { label: 'Résumé', icon: Mail, url: '#' }

// Each stage is a chapter in one story: from zero → to the corporate world.
export const sections = [
  { key: 'intro', label: 'Intro', num: '01', accent: '#ff7a5c', story: 'Every journey starts from zero.' },
  { key: 'about', label: 'About', num: '02', accent: '#f6a734', story: 'A kid who loved to build things.' },
  { key: 'skills', label: 'Skills', num: '03', accent: '#2ec5b6', story: 'Learning the craft, one tool at a time.' },
  { key: 'projects', label: 'Projects', num: '04', accent: '#6f8bff', story: 'Turning ideas into real, shipped things.' },
  { key: 'experience', label: 'Experience', num: '05', accent: '#ff6f9c', story: 'Stepping into the working world.' },
  { key: 'journey', label: 'Journey', num: '06', accent: '#8ad36b', story: 'Every milestone on the climb.' },
  { key: 'contact', label: 'Contact', num: '07', accent: '#ff7a5c', story: 'The road leads to the corporate world - let’s build what’s next.' },
]

export const navLinks = sections.map((s) => ({ label: s.label, num: s.num }))
