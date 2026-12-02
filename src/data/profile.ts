/**
 * Single source of truth for personal details.
 * Items marked PLACEHOLDER are safe to edit. Nothing here is invented.
 */
export const profile = {
  firstName: 'Bondapalli',
  lastName: 'Praneeth',
  fullName: 'Bondapalli Praneeth',
  shortName: 'Praneeth',
  location: 'Hyderabad, India',
  roles: ['AI & Software Engineer', 'Motorsport Data Analytics'],
  tagline: ['Engineering ideas.', 'Building intelligent systems.', 'Inspired by'],
  taglineAccent: 'performance.',
  objective:
    'To work with Formula 1 teams and motorsport engineering organisations internationally, building software, AI and data systems that help engineers make faster, better-informed decisions.',
  email: 'bondapallipraneeth@gmail.com',
  // PLACEHOLDER: path to your CV PDF inside /public (e.g. '/Praneeth-CV.pdf'). Empty hides the button.
  resumeUrl: '',
  links: {
    github: 'https://github.com/BondapalliPraneeth',
    linkedin: 'https://www.linkedin.com/in/bondapalli-praneeth-1522a53b4/',
    telemetry: 'https://f1telemetryanalyticsplatform.netlify.app',
  },
  education: {
    degree: 'B.Tech in Computer Science & Engineering',
    institution: 'Anurag University',
    graduated: '3 May 2026',
  },
  interests: [
    'Formula 1 Software Engineering',
    'AI and Machine Learning Engineering',
    'Motorsport Data Science',
    'Telemetry and Data Engineering',
    'Race Strategy and Performance Analytics',
  ],
} as const;

export const navItems = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Experience', to: '/experience' },
  { label: 'Projects', to: '/projects' },
  { label: 'Skills', to: '/skills' },
  { label: 'Contact', to: '/contact' },
] as const;
