/**
 * All portfolio copy lives here — edit this file to change any text on the site.
 * Only facts supplied by Vignesh are used; nothing is invented.
 */

export type Social = {
  label: string;
  href: string;
  display: string;
  icon: 'linkedin' | 'email' | 'phone' | 'whatsapp';
};

export type Role = {
  title: string;
  company: string;
  sector: string;
  location: string;
  period: string;
  summary: string;
  points: string[];
};

export type Project = {
  slug: string;
  name: string;
  description: string;
  stack: string[];
  href?: string;
  cover: string;
  featured?: boolean;
};

export type TechNode = { name: string; group: 'core' | 'styling' | 'backend' | 'tooling' | 'practice'; color: string; note: string };

export type AiTool = { name: string; note: string };

export type Credential = { kind: 'degree' | 'cert'; title: string; issuer: string; year?: string; detail?: string };

export const profile = {
  name: 'Vignesh S',
  firstName: 'Vignesh',
  title: 'Frontend Developer',
  tagline: 'Frontend Developer · React & Next.js · AI-Native Builder',
  location: 'Chennai, India',
  email: 'vignesh.senthil11400@gmail.com',
  phone: '+91 9360792298',
  phoneHref: 'tel:+919360792298',
  whatsapp: 'https://wa.me/919360792298',
  linkedin: 'https://www.linkedin.com/in/vignesh-s-2b137825a/',
  linkedinDisplay: 'linkedin.com/in/vignesh-s',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://my-portfolio-liquid.vercel.app',
  roles: ['Frontend Developer', 'React & Next.js Engineer', 'AI-Native Builder', 'Delivery Lead'],
  languages: ['English', 'Tamil'],
  interests: ['Coding challenges', 'Chess', 'Badminton', 'Fitness'],
} as const;

export const socials: Social[] = [
  { label: 'LinkedIn', href: profile.linkedin, display: profile.linkedinDisplay, icon: 'linkedin' },
  { label: 'Email', href: `mailto:${profile.email}`, display: profile.email, icon: 'email' },
  { label: 'Phone', href: profile.phoneHref, display: profile.phone, icon: 'phone' },
  { label: 'WhatsApp', href: profile.whatsapp, display: 'WhatsApp', icon: 'whatsapp' },
];

export const about = {
  heading: 'I build interfaces that ship — and teams that ship them.',
  bio: [
    'I’m a Frontend Developer at Remitbee, a fintech company in Chennai. I’m the core developer and delivery lead of BeeHub — an in-house HRMS we built from scratch that fully replaced a third-party service provider.',
    'I own BeeHub’s frontend architecture and its shared component library, and I care about performance, accessibility and cross-browser polish. I run our sprints, stand-ups and Jira planning, and I work AI-native: coding agents every day, with every line verified through review and testing.',
  ],
  stats: [
    { prefix: '~', value: 2, suffix: ' yrs', label: 'in fintech' },
    { prefix: '', value: 1, suffix: '', label: 'HRMS shipped from scratch' },
    { prefix: '', value: 2, suffix: '', label: 'interns mentored' },
  ],
};

export const experience: Role[] = [
  {
    title: 'Frontend Developer',
    company: 'Remitbee',
    sector: 'Fintech',
    location: 'Chennai',
    period: 'Oct 2025 – Present',
    summary:
      'Core developer and delivery lead of BeeHub, an in-house HRMS built from scratch that fully replaced a third-party service provider.',
    points: [
      'Modules: onboarding, employee management, attendance, leave, payroll integration and reporting dashboards.',
      'Own the frontend architecture and a shared, reusable component library.',
      'Performance optimisation, accessibility, cross-browser compatibility and client-side validation.',
      'Front-end testing and debugging; QA bug triage.',
      'Lead sprints, daily stand-ups, Jira planning and blocker resolution.',
      'Use AI coding agents daily and verify their output through review and testing.',
      'Mentored two interns and coordinated campus-hiring interviews.',
    ],
  },
  {
    title: 'Full Stack Developer Intern',
    company: 'Remitbee',
    sector: 'Fintech',
    location: 'Chennai',
    period: 'Jan 2025 – Sep 2025',
    summary: 'Built BeeHub from the ground up — and converted to full-time.',
    points: [
      'Next.js, React.js, SCSS and Sequelize.js.',
      'SQL queries and REST APIs.',
      'Reusable components and coding standards.',
      'Agile sprints.',
    ],
  },
];

export const beehub = {
  intro:
    'An in-house HRMS, built from scratch, that fully replaced a third-party service provider. I own its frontend architecture and lead its delivery.',
  pillars: ['Architecture ownership', 'Shared component library', 'Performance', 'Accessibility', 'Delivery leadership'],
  modules: [
    { name: 'Onboarding', code: 'MOD-01', blurb: 'New-hire flows with client-side validation at every step.', pillar: 'Shared component library' },
    { name: 'Employee Mgmt', code: 'MOD-02', blurb: 'Employee records and management screens on a shared, reusable component library.', pillar: 'Architecture ownership' },
    { name: 'Attendance', code: 'MOD-03', blurb: 'Attendance views tuned for performance and cross-browser consistency.', pillar: 'Performance' },
    { name: 'Leave', code: 'MOD-04', blurb: 'Leave workflows built to be accessible and keyboard-friendly.', pillar: 'Accessibility' },
    { name: 'Payroll Integration', code: 'MOD-05', blurb: 'Frontend for the payroll integration, wired to REST APIs.', pillar: 'Architecture ownership' },
    { name: 'Reporting', code: 'MOD-06', blurb: 'Reporting dashboards — planned, sprinted and shipped through Jira.', pillar: 'Delivery leadership' },
  ],
};

export const techStack: TechNode[] = [
  { name: 'React.js', group: 'core', color: '#61DAFB', note: 'Component architecture for BeeHub' },
  { name: 'Next.js', group: 'core', color: '#FFFFFF', note: 'App framework BeeHub was built on' },
  { name: 'TypeScript', group: 'core', color: '#3178C6', note: 'Typed, safer frontends' },
  { name: 'JavaScript', group: 'core', color: '#F7DF1E', note: 'ES6+' },
  { name: 'HTML5', group: 'core', color: '#E34F26', note: 'Semantic, accessible markup' },
  { name: 'CSS3', group: 'styling', color: '#2965F1', note: 'Layout and motion' },
  { name: 'SCSS', group: 'styling', color: '#CD6799', note: 'BeeHub styling' },
  { name: 'Tailwind CSS', group: 'styling', color: '#38BDF8', note: 'Utility-first styling' },
  { name: 'Material-UI', group: 'styling', color: '#007FFF', note: 'Component framework' },
  { name: 'styled-components', group: 'styling', color: '#DB7093', note: 'CSS-in-JS' },
  { name: 'REST APIs', group: 'backend', color: '#00E5FF', note: 'Integration with backend services' },
  { name: 'Node.js', group: 'backend', color: '#5FA04E', note: 'JavaScript runtime' },
  { name: 'Sequelize.js', group: 'backend', color: '#52B0E7', note: 'ORM used in BeeHub' },
  { name: 'SQL', group: 'backend', color: '#A78BFA', note: 'Basic queries' },
  { name: 'Webpack', group: 'tooling', color: '#8DD6F9', note: 'Bundling' },
  { name: 'npm', group: 'tooling', color: '#CB3837', note: 'Package management' },
  { name: 'Git', group: 'tooling', color: '#F05032', note: 'Version control' },
  { name: 'GitHub', group: 'tooling', color: '#E8ECF5', note: 'Code hosting' },
  { name: 'Bitbucket', group: 'tooling', color: '#2684FF', note: 'Code hosting' },
  { name: 'Jira', group: 'tooling', color: '#2684FF', note: 'Sprint planning' },
  { name: 'VS Code', group: 'tooling', color: '#23A9F2', note: 'Editor' },
  { name: 'Agile / Scrum', group: 'practice', color: '#FF2BD6', note: 'Sprints, stand-ups, planning' },
  { name: 'Responsive design', group: 'practice', color: '#7C3AED', note: '360px to 4K' },
  { name: 'Accessibility', group: 'practice', color: '#7C3AED', note: 'Keyboard, contrast, semantics' },
  { name: 'Performance', group: 'practice', color: '#7C3AED', note: 'Optimisation' },
  { name: 'Cross-browser', group: 'practice', color: '#7C3AED', note: 'Compatibility' },
  { name: 'Form validation', group: 'practice', color: '#7C3AED', note: 'Client-side validation' },
  { name: 'Testing & debugging', group: 'practice', color: '#7C3AED', note: 'Front-end testing' },
];

export const aiToolkit = {
  workflow: ['spec', 'agent', 'review', 'test', 'ship'],
  terminal: [
    { cmd: 'cat spec.md', out: '→ scope, acceptance criteria, edge cases' },
    { cmd: 'agent run --task spec.md', out: '→ AI coding agent drafts the implementation' },
    { cmd: 'git diff --stat && review', out: '→ every line read and verified by a human' },
    { cmd: 'npm test', out: '→ tests + manual QA pass' },
    { cmd: 'ship', out: '✓ merged, deployed, monitored' },
  ],
  tools: [
    { name: 'Claude Code', note: 'Agentic coding in the terminal' },
    { name: 'GitHub Copilot', note: 'In-editor completion' },
    { name: 'Cursor', note: 'AI-first editor' },
    { name: 'Windsurf', note: 'Agentic IDE' },
    { name: 'Claude (Cowork)', note: 'Research & docs' },
    { name: 'ChatGPT', note: 'Ideation' },
    { name: 'Google Gemini', note: 'Assistant' },
    { name: 'v0', note: 'UI generation' },
    { name: 'Lovable', note: 'App prototyping' },
    { name: 'Prompt Engineering', note: 'Specs agents can execute' },
    { name: 'MCP connectors', note: 'Jira/Atlassian, Figma, Notion' },
    { name: 'Figma-to-code', note: 'AI-assisted design handoff' },
  ] as AiTool[],
};

export const projects: Project[] = [
  {
    slug: 'checkmate-arena',
    name: 'Checkmate Arena',
    description:
      'A mobile-friendly chess web app for playing colleagues and running office tournaments — built and deployed end-to-end with AI coding agents.',
    stack: ['Web app', 'Mobile-friendly', 'Built with AI agents'],
    href: 'https://checkmate-arena-o5yz.onrender.com/',
    cover: '/projects/checkmate-cover.svg',
    featured: true,
  },
  {
    slug: 'portfolio-v1',
    name: 'Portfolio v1',
    description:
      '“Still Loading”, the first version of this portfolio: my photo as live ASCII art drawn by a custom WebGL shader, with a decode-in intro, a hover lens that reveals the real photo and click shockwaves, in a warm editorial theme. Built with AI coding agents.',
    stack: ['Next.js', 'WebGL / GLSL', 'GSAP'],
    href: 'https://portfolio-2026-mu-dusky.vercel.app',
    cover: '/projects/portfolio-v1.jpg',
  },
  {
    slug: 'ecommerce',
    name: 'E-Commerce Website',
    description: 'An e-commerce website built with core web technologies.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    cover: '/projects/ecommerce-cover.svg',
  },
];

export const credentials: Credential[] = [
  {
    kind: 'degree',
    title: 'B.E. Computer Science Engineering',
    issuer: 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
    year: '2021 – 2025',
    detail: 'Avadi, Chennai',
  },
  { kind: 'cert', title: 'Project Management for Beginners', issuer: 'Udemy', year: '2026' },
  { kind: 'cert', title: 'Certified Web Developer', issuer: 'Pantech' },
  { kind: 'cert', title: 'Web Development', issuer: 'DevTown, Microsoft & Google' },
];

export const beyond = [
  { key: 'chess', title: 'Chess', blurb: 'Enough to build an arena for it.' },
  { key: 'badminton', title: 'Badminton', blurb: 'Fast reflexes, off the keyboard.' },
  { key: 'fitness', title: 'Fitness', blurb: 'Consistency, reps, progress.' },
] as const;

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'beehub', label: 'BeeHub' },
  { id: 'stack', label: 'Stack' },
  { id: 'ai', label: 'AI' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];
