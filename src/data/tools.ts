// Icons for tools and services are rendered from lucide-react
// (see components/ui/ToolIcon.tsx and getServiceIcon in pages/About.tsx).

export interface Tool {
  name: string;
  desc: string;
  category: string;
}

export const tools: Record<string, Tool[]> = {
  'Languages & Systems': [
    { name: 'Rust',               desc: 'Systems, memory safety & Tauri v2 desktop', category: 'Languages & Systems' },
    { name: 'C / C++',            desc: 'OS kernel, bare-metal boot & high perf',    category: 'Languages & Systems' },
    { name: 'Java',               desc: 'Learned for the Nuberry API: Java 25',      category: 'Languages & Systems' },
    { name: 'Python',             desc: 'AI orchestration, Google ADK & neural ops', category: 'Languages & Systems' },
    { name: 'TypeScript',         desc: 'Type-safe enterprise web & desktop apps',    category: 'Languages & Systems' },
    { name: 'Assembly (x86_64)',  desc: 'Bare-metal early boot & CPU registers',     category: 'Languages & Systems' },
    { name: 'SQL & BigQuery',     desc: 'Telemetry analytics & vector datasets',      category: 'Languages & Systems' },
  ],
  Backend: [
    { name: 'Spring Boot',          desc: 'Modular Spring APIs for fintech at Nuberry', category: 'Backend' },
    { name: 'PostgreSQL & Flyway',  desc: 'Relational schemas & versioned migrations',  category: 'Backend' },
    { name: 'Redis Streams',        desc: 'Event streams between service modules',      category: 'Backend' },
    { name: 'JUnit & Testcontainers', desc: 'Integration tests against real databases', category: 'Backend' },
  ],
  Development: [
    { name: 'React',          desc: 'Component-driven UIs & React 19',  category: 'Development' },
    { name: 'Flutter',        desc: 'Cross-platform mobile apps',       category: 'Development' },
    { name: 'Tauri v2',       desc: 'Rust-powered lightweight desktop', category: 'Development' },
    { name: 'Next.js',        desc: 'Full-stack React framework',       category: 'Development' },
    { name: 'Tailwind CSS',   desc: 'Utility-first styling',            category: 'Development' },
  ],
  Design: [
    { name: 'Three.js',       desc: 'Real-time 3D & WebGL rendering',   category: 'Design' },
    { name: 'Framer Motion',  desc: 'Production-grade animations',      category: 'Design' },
    { name: 'Figma',          desc: 'Design systems & scalable UI',     category: 'Design' },
    { name: 'Framer',         desc: 'Prototypes & live experiences',    category: 'Design' },
  ],
  'AI & Systems': [
    { name: 'Google ADK 2.0', desc: 'Autonomous multi-agent systems',    category: 'AI & Systems' },
    { name: 'LangChain',      desc: 'LLM orchestration & agents',        category: 'AI & Systems' },
    { name: 'FastAPI',        desc: 'High-throughput async backend APIs', category: 'AI & Systems' },
    { name: 'Supabase',       desc: 'Database & realtime backend',       category: 'AI & Systems' },
  ],
  Collaboration: [
    { name: 'GitHub',         desc: 'Version control & CI/CD workflows', category: 'Collaboration' },
    { name: 'Linear',         desc: 'Product & sprint management',       category: 'Collaboration' },
    { name: 'Notion',         desc: 'Docs & architectural specs',        category: 'Collaboration' },
    { name: 'Vercel',         desc: 'Deployment & edge hosting',         category: 'Collaboration' },
  ],
};

export const services = [
  {
    category: 'FRONTEND',
    title: 'Cinematic Web Development',
    description: 'Premium React & Next.js websites with smooth animations, immersive interactions, and responsive performance-first architecture.',
  },
  {
    category: 'AI SYSTEMS',
    title: 'AI Product Engineering',
    description: 'Building AI-powered apps, intelligent workflows, chatbot systems, and experimental artificial intelligence experiences.',
  },
  {
    category: 'UI/UX',
    title: 'Interactive Experience Design',
    description: 'Designing futuristic interfaces with motion design, storytelling, premium layouts, and engaging user experiences.',
  },
  {
    category: '3D WEB',
    title: 'Three.js & WebGL Experiences',
    description: 'Creating interactive 3D scenes, scroll-driven animations, and immersive web visuals using Three.js and React Three Fiber.',
  },
  {
    category: 'PERFORMANCE',
    title: 'Frontend Optimization',
    description: 'Optimizing websites for smooth 60FPS interactions, scalability, accessibility, and production-grade responsiveness.',
  },
  {
    category: 'BRANDING',
    title: 'Portfolio & Product Identity',
    description: 'Crafting modern digital identities, developer portfolios, visual systems, and startup-style product presentations.',
  },
];

export interface Experience {
  role: string;
  company: string;
  companyUrl?: string;
  period: string;
  /** Earlier title at the same company, shown under the current role. */
  previousRole?: string;
  description: string;
  /** Accomplished [X], as measured by [Y], by doing [Z]. */
  highlights?: string[];
}

export const experience: Experience[] = [
  {
    role: 'Full Stack Engineer',
    company: 'Nuberry (formerly taru.money)',
    companyUrl: 'https://nuberry.in',
    period: 'Nov 2026: Present',
    previousRole: 'Flutter Developer, Oct 2026',
    description: 'Joined in October on the Flutter app, then moved to the backend of a children\'s mutual-fund investing platform in November. Learned Java and Spring Boot from scratch for the Nuberry API.',
    highlights: [
      'Built the account setup, autopay and SIP features of the investing backend, measured by 4 merged milestones across 9 merged pull requests, by implementing BSE client registration, eNACH autopay mandates, SIPs and step-ups in Java 25 and Spring Boot.',
      'Became a core contributor within 5 weeks of picking up Java, measured by 135 of 714 commits and 279 of 925 Java source files on main, by learning Java and Spring Boot from scratch for the API.',
      'Backed each milestone with tests, measured by 82 test classes and 528 test methods merged to main, by writing JUnit and Testcontainers tests alongside every feature.',
      'Gave every user consent one auditable store, measured by 8 consent types handled (including child data, FATCA and PEP), by designing and building the consent module.',
      'Designed before building, measured by 48 architecture decision records, by documenting each user journey ahead of its milestone.',
      'Closed a critical JVM vulnerability before launch, measured by build and startup checks that reject unpatched JDKs, by adding a Maven enforcer rule and a runtime guard.',
    ],
  },
  {
    role: 'Systems & Desktop Engineer',
    company: 'Vectoris',
    period: '2025: Present',
    description: 'Engineered a high-performance native desktop AI takeoff platform with Tauri v2, Rust 2021, and React 19. Designed IPC bridges and local AI execution pipelines.',
  },
  {
    role: 'Operating Systems Architect',
    company: 'MahinaOS',
    period: '2024: Present',
    description: 'Developed an x86_64 bare-metal micro-operating system from scratch using C++, C, and Assembly. Built luna-init PID 1, VGA framebuffer driver, and memory manager.',
  },
  {
    role: 'AI Systems Developer',
    company: 'Veronica AI & AEGIS Project',
    period: '2025: Present',
    description: 'Architecting multi-agent decision intelligence and conversational AI systems with Google ADK 2.0, Python, BigQuery telemetry, and memory persistence.',
  },
  {
    role: 'Founder & Lead Developer',
    company: 'STEM Idea Adventure',
    period: '2024: Present',
    description: 'Founded and built an interactive STEM education platform from scratch. Led product strategy, design, and full-stack development.',
  },
  {
    role: 'Interactive Web & 3D Developer',
    company: 'Independent Projects Lab',
    period: '2023: Present',
    description: 'Delivering cinematic Three.js WebGL experiences, animation-rich interfaces, and performance-optimized frontends for modern web applications.',
  },
];
