export type RoleStage = {
  title: string;
  period: string;
  bullets: string[];
  stack: string[];
};

export type ExperienceItem = {
  id: string;
  company: string;
  role: string;
  roles?: RoleStage[];
  period: string;
  location: string;
  logo: string;
  logoSurface: "light" | "dark-indigo";
  isCurrent?: boolean;
  highlights?: string[];
  bullets: string[];
  stack: string[];
  caseStudyHref?: string;
};

export type CaseStudyMetric = {
  value: string;
  label: string;
};

export type CaseStudy = {
  slug: "rout3" | "goeasy" | "noblkids";
  index: string;
  company: string;
  title: string;
  subtitle: string;
  role: string;
  timeline: string;
  domain: string;
  liveUrl: string;
  previewImage: string;
  animatedImage?: string;
  summary: string;
  metrics: CaseStudyMetric[];
  overview: string;
  highlights: string[];
  challenge: string;
  solution: string;
  learnings: string[];
  futureDirection: string;
  techStack: string[];
  nextSlug: "rout3" | "goeasy" | "noblkids";
};

export type SkillGroup = {
  category: string;
  items: string[];
};

export const PROFILE = {
  name: "Victor Chung",
  initials: "VC",
  currentRole: "Software Engineer",
  currentCompany: "The Weather Network (Pelmorex)",
  shortCompany: "The Weather Network",
  location: "Toronto, Canada",
  email: "victorchung2013@gmail.com",
  website: "victorchung.ca",
  linkedin: "https://www.linkedin.com/in/victor-chung-ca/",
  github: "https://github.com/TheVicBro",
  resumeUrl: "/VictorChung_Resume.pdf",
  education: {
    school: "York University",
    degree: "Bachelor of Engineering, Computer Engineering",
    location: "Toronto, ON",
    graduation: "Apr 2026",
  },
} as const;

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "weather-network",
    company: "The Weather Network (Pelmorex)",
    role: "Software Engineer",
    period: "Oct 2026 – Present",
    location: "Oakville, ON",
    logo: "/pelmorex.jpg",
    logoSurface: "light",
    isCurrent: true,
    highlights: [
      "The Weather Network · MétéoMédia · El Tiempo",
      "Unified Multi-Brand Platform",
      "Millions of Daily Users",
    ],
    bullets: [
      "Architecting and scaling foundational backend APIs and microservices in Go and Node.js powering dynamic application layouts and personalization across The Weather Network, MétéoMédia, and El Tiempo.",
      "Evolving Pelmorex's next-generation unified weather platform—a single app binary serving multiple brands and platforms for millions of daily users.",
      "Optimizing low-latency services across AWS, GCP, Docker, and Kubernetes while shipping end-to-end features and automated App Store / Google Play releases with React Native, TypeScript, Jenkins, and Fastlane.",
    ],
    stack: [
      "Go",
      "Node.js",
      "TypeScript",
      "React Native",
      "AWS",
      "GCP",
      "Docker",
      "Kubernetes",
      "Jenkins",
      "Fastlane",
    ],
  },
  {
    id: "league",
    company: "League",
    role: "Software Engineer (Part-time) · prev. Intern",
    period: "Sep 2025 – Apr 2026",
    location: "Toronto, ON",
    logo: "/league.webp",
    logoSurface: "dark-indigo",
    highlights: ["Intern → Part-Time Return", "iOS & Android", "Internal SDK Architecture"],
    roles: [
      {
        title: "Software Engineer (Part-time)",
        period: "Jan 2026 – Apr 2026",
        bullets: [
          "Bootstrapped the architecture for a new tenant application by adapting existing core modules and refactoring an internal SDK to expose public upload workflows.",
          "Delivered an API-backed Communication Preferences interface for the Quest iOS app, implementing UI coordinators, view models, and unit/snapshot tests to ensure scalable navigation and state management.",
        ],
        stack: ["Swift", "Kotlin", "Go"],
      },
      {
        title: "Software Engineer Intern",
        period: "Sep 2025 – Dec 2025",
        bullets: [
          "Delivered the full-stack implementation of a configurable settings feature for the tenant app, managing routing logic via Contentful to ensure consistent behavior on both mobile platforms.",
          "Developed a UI component using an internal framework, visible only to configured user groups, integrating an external service via an iOS WebView on Google Cloud Platform.",
        ],
        stack: ["Swift", "Kotlin", "Go", "Contentful", "YAML", "GCP"],
      },
    ],
    bullets: [],
    stack: ["Swift", "Kotlin", "Go", "Contentful", "YAML", "GCP"],
  },
  {
    id: "pelmorex-intern",
    company: "The Weather Network (Pelmorex)",
    role: "Software Engineer Intern",
    period: "Sep 2024 – Apr 2025",
    location: "Oakville, ON",
    logo: "/pelmorex.jpg",
    logoSurface: "light",
    highlights: ["10M+ users", "85% LLM cost cut", "$140K API product"],
    bullets: [
      "Engineered a real-time interactive map layer to visualize weather alert geometry, boosting developer velocity by eliminating manual queries and ensuring scalability for a 10M+ user base.",
      "Pioneered a system that generates targeted questions for weather alerts, providing users quick access to critical information while reducing LLM costs by 85% through efficient caching.",
      "Developed a data processing service to translate weather metrics into a proprietary respiratory risk score, powering a new API product for marketing campaigns valued at $140K.",
    ],
    stack: ["Go", "React", "TypeScript", "Protobuf", "Langfuse", "JSON"],
  },
  {
    id: "noblkids",
    company: "Nobl Kids",
    role: "Software Engineer",
    period: "Sep 2024 – Dec 2024",
    location: "Toronto, ON",
    logo: "/nobllogo.jpg",
    logoSurface: "light",
    highlights: ["+100% Lighthouse performance", "B2B & B2C launch"],
    bullets: [
      "Translated UI/UX designs into responsive B2B and B2C landing pages from scratch, improving the Google Lighthouse performance score by 100% through modern, optimized code.",
      "Restructured the multi-step editing system into a single page with progressive saving functionality, eliminating data loss risks and reducing user friction through efficient state management.",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    caseStudyHref: "/noblkids",
  },
  {
    id: "rout3",
    company: "Rout3",
    role: "Founding Engineer",
    period: "May 2024 – Aug 2024",
    location: "Toronto, ON",
    logo: "/rout3logo.jpg",
    logoSurface: "light",
    highlights: ["76× cost reduction", "$10K YorkU funding"],
    bullets: [
      "Led the development of a web app that abstracted the complexity of using multiple LLMs, achieving up to a 76× reduction in operational costs.",
      "Designed and developed a high-performance landing page for LLM Proxy, leveraging static site generation to ensure near-instant loading times and maximize SEO performance.",
      "Secured $10,000 in funding from YorkU to accelerate development and enhance project capabilities.",
    ],
    stack: ["React", "Svelte", "Astro", "TypeScript", "Python", "FastAPI", "Tailwind CSS"],
    caseStudyHref: "/rout3",
  },
  {
    id: "goeasy",
    company: "goeasy",
    role: "Frontend Engineer Intern",
    period: "Jan 2023 – Sep 2023",
    location: "Mississauga, ON",
    logo: "/goeasylogo.jpg",
    logoSurface: "light",
    highlights: ["50,000+ users", "96% test accuracy"],
    bullets: [
      "Owned a platform-wide UI enhancement initiative, collaborating with stakeholders to identify and implement changes that improved visual consistency and accessibility for 50,000+ users.",
      "Developed 20+ integration tests for Apollo Server, achieving a 96% success rate in identifying data inconsistencies across various account types, boosting system reliability.",
    ],
    stack: ["React", "Next.js", "Contentful", "Apollo", "GraphQL", "Jest", "Supertest"],
    caseStudyHref: "/goeasy",
  },
  {
    id: "moh",
    company: "Ontario Ministry of Health",
    role: "Cloud Engineer Intern",
    period: "Sep 2021 – Aug 2022",
    location: "Toronto, ON",
    logo: "/moh.jpg",
    logoSurface: "light",
    highlights: ["$6,000+ annual savings", "40+ hrs/mo saved"],
    bullets: [
      "Developed an in-house Power Apps workflow, eliminating the need for third-party services, resulting in savings of $6,000+ annually and bolstering data security and privacy.",
      "Streamlined reporting via Azure automation, reducing manual workload by 40+ hours monthly.",
    ],
    stack: ["Azure", "Logic Apps", "Data Factory", "Blob Storage", "REST API", "SQL"],
  },
];

export const CASE_STUDIES: Record<CaseStudy["slug"], CaseStudy> = {
  rout3: {
    slug: "rout3",
    index: "01",
    company: "Rout3",
    title: "LLM Proxy Dashboard",
    subtitle: "Multi-model routing control plane and real-time usage telemetry",
    role: "Founding Engineer",
    timeline: "May 2024 – Aug 2024",
    domain: "rout3.com",
    liveUrl: "https://rout3.com",
    previewImage: "/rout3-opt.jpg",
    animatedImage: "/rout3.gif",
    summary:
      "Unified web control plane for routing requests across multiple Large Language Model providers—achieving up to a 76× reduction in operational costs with real-time telemetry and secure API key management.",
    metrics: [
      { value: "76×", label: "Operational Cost Reduction" },
      { value: "$10K", label: "YorkU Startup Funding" },
      { value: "Multi-LLM", label: "Unified Routing Layer" },
    ],
    overview:
      "As Founding Engineer at Rout3, I led the architecture and implementation of the web application for LLM Proxy—a developer platform designed to optimize and simplify working across multiple language model providers. Alongside the interactive Svelte/TypeScript dashboard, I engineered a statically generated Astro landing page built for near-instant load times and SEO.",
    highlights: [
      "Intuitive multi-provider dashboard for configuring routing policies and fallback models across LLM vendors.",
      "Secure API key provisioning and rotation workflow backed by Python and FastAPI services.",
      "Real-time cost, latency, and token consumption visualizations powered by Chart.js and Luxon.",
      "Stateless authentication, role-aware account management, and granular per-model configuration settings.",
      "High-performance statically generated landing page built with Astro, TypeScript, and Tailwind CSS.",
    ],
    challenge:
      "Every LLM provider exposes distinct request schemas, authentication flows, rate limits, and billing granularities—creating fragmented developer ergonomics and opaque cost spikes when teams scale beyond a single vendor.",
    solution:
      "Designed a flexible abstraction layer normalizing provider configurations, usage telemetry, and key lifecycles into a single cohesive interface. Paired reactive Svelte state management with time-series charting so engineering teams can inspect cost-vs-quality tradeoffs in real time.",
    learnings: [
      "Deepened architectural understanding of LLM routing heuristics, token economics, and provider API contracts.",
      "Built high-frequency, data-dense interfaces in Svelte with minimal runtime overhead.",
      "Balanced rapid startup iteration with clean state boundaries across Python/FastAPI and TypeScript frontends.",
    ],
    futureDirection:
      "Automated semantic routing policies that dynamically pick the lowest-cost model meeting a quality threshold, expanded provider integrations, and alerting webhooks for anomaly detection.",
    techStack: [
      "Svelte",
      "React",
      "Astro",
      "TypeScript",
      "Python",
      "FastAPI",
      "Tailwind CSS",
      "Chart.js",
      "Luxon",
    ],
    nextSlug: "goeasy",
  },
  goeasy: {
    slug: "goeasy",
    index: "02",
    company: "goeasy",
    title: "Consumer Finance Web Platform",
    subtitle: "Platform-wide UI modernization and GraphQL reliability engineering",
    role: "Frontend Engineer Intern",
    timeline: "Jan 2023 – Sep 2023",
    domain: "goeasyconnect.com",
    liveUrl: "https://goeasyconnect.com/",
    previewImage: "/goeasy-opt.jpg",
    summary:
      "Owned a platform-wide UI enhancement initiative serving 50,000+ financial services users—improving visual consistency, accessibility, and Apollo GraphQL reliability across web and headless CMS workflows.",
    metrics: [
      { value: "50K+", label: "Users Reached" },
      { value: "96%", label: "Apollo Test Accuracy" },
      { value: "20+", label: "Integration Test Suites" },
      { value: "−25%", label: "Bounce Rate Drop" },
    ],
    overview:
      "At goeasy, I owned a cross-functional UI modernization initiative spanning the customer-facing web application. Working closely with product stakeholders and designers, I elevated visual consistency and accessibility across loan offer flows while hardening backend GraphQL data integrity with comprehensive automated testing.",
    highlights: [
      "Redesigned and implemented responsive, accessible UI surfaces across core customer loan and offer journeys for 50,000+ users.",
      "Integrated Contentful headless CMS models so product teams could publish offer updates safely without code deployments.",
      "Optimized client-side data fetching and cache normalization through Apollo GraphQL.",
      "Authored 20+ Apollo Server integration tests using Jest and Supertest, achieving a 96% success rate catching cross-account data inconsistencies.",
    ],
    challenge:
      "Navigating a mature, high-stakes consumer finance codebase while rolling out visual improvements without regressing live loan flows—and keeping web experiences aligned with the existing mobile app.",
    solution:
      "Audited layout and state boundaries component-by-component, uncovering and fixing underlying state management edge cases alongside UI polish. Standardized shared design patterns and paired every critical data contract with Jest + Supertest integration coverage.",
    learnings: [
      "Production mastery of Next.js rendering patterns and performance profiling at consumer scale.",
      "Deepened expertise in GraphQL schema design, Apollo cache behavior, and automated integration testing.",
      "Effective cross-functional collaboration with product and design stakeholders in a regulated financial domain.",
    ],
    futureDirection:
      "Formalizing a versioned cross-platform design system shared between web and mobile clients, alongside structured telemetry to continuously track funnel accessibility and conversion.",
    techStack: [
      "Next.js",
      "React",
      "JavaScript",
      "Contentful",
      "Apollo",
      "GraphQL",
      "Jest",
      "Supertest",
      "CSS Modules",
    ],
    nextSlug: "noblkids",
  },
  noblkids: {
    slug: "noblkids",
    index: "03",
    company: "Nobl Kids",
    title: "B2B & B2C Marketplace",
    subtitle: "High-performance landing architecture and progressive single-page editor",
    role: "Software Engineer",
    timeline: "Sep 2024 – Dec 2024",
    domain: "noblkids.com",
    liveUrl: "https://noblkids.com",
    previewImage: "/noblkids-opt.jpg",
    summary:
      "Engineered responsive B2B and B2C landing experiences from scratch—improving Google Lighthouse performance by 100%—and restructured a multi-step editor into a single-page progressive-save workflow.",
    metrics: [
      { value: "+100%", label: "Lighthouse Score Gain" },
      { value: "B2B + B2C", label: "Dual Audience Launch" },
      { value: "Zero", label: "Draft Data-Loss Regressions" },
    ],
    overview:
      "Nobl Kids connects families across the Greater Toronto Area with extracurricular activities and gives local activity providers modern business tools. I built the responsive B2B and B2C marketing surfaces from design specs and re-engineered the provider listing editor to eliminate friction and prevent lost drafts.",
    highlights: [
      "Built responsive B2B and B2C landing pages from scratch using React, TypeScript, Tailwind CSS, and Framer Motion.",
      "Improved Google Lighthouse performance score by 100% through asset optimization, GPU-composited motion, and lean bundle architecture.",
      "Restructured a brittle multi-step editing wizard into a single-page workspace with progressive auto-saving.",
      "Crafted interactive feature showcases, Magic Search previews, and fluid scroll choreography with mobile-first breakpoints.",
    ],
    challenge:
      "Delivering playful, motion-rich visual storytelling across mobile and desktop devices without tanking frame rates or Lighthouse scores—while simultaneously simplifying a multi-step form where providers risked losing unsaved edits.",
    solution:
      "Built responsive animation hooks and intersection-driven GPU transforms so motion remained silky at 60fps across viewports. Consolidated fragmented form state into a single-page TypeScript state model with progressive persistence.",
    learnings: [
      "Performance-first Framer Motion choreography using composited properties and reduced-motion fallbacks.",
      "Designing dual-sided marketplace narratives that speak clearly to both parents and business operators.",
      "State-machine thinking for resilient progressive-save form workflows.",
    ],
    futureDirection:
      "Interactive live-search playground embedded directly in the landing hero, verified parent testimonials, and a dynamic pricing estimator for extracurricular providers.",
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    nextSlug: "rout3",
  },
};

export const CASE_STUDY_LIST: CaseStudy[] = [
  CASE_STUDIES.rout3,
  CASE_STUDIES.goeasy,
  CASE_STUDIES.noblkids,
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    items: [
      "Go (Golang)",
      "TypeScript",
      "JavaScript",
      "Swift",
      "Kotlin",
      "Python",
      "C / C++ / C#",
      "Java",
      "SQL",
      "GraphQL",
    ],
  },
  {
    category: "Mobile & Web",
    items: [
      "React Native",
      "React.js",
      "Next.js",
      "Svelte",
      "Astro",
      "iOS (Swift / UIKit)",
      "Android (Kotlin)",
      "Tailwind CSS",
    ],
  },
  {
    category: "Backend & Data",
    items: [
      "Node.js",
      "Microservices",
      "FastAPI",
      "Apollo GraphQL",
      "Protobuf",
      "REST APIs",
      "Contentful",
      "Langfuse",
    ],
  },
  {
    category: "Cloud & DevOps",
    items: [
      "AWS",
      "Google Cloud (GCP)",
      "Microsoft Azure",
      "Docker",
      "Kubernetes",
      "Jenkins",
      "Fastlane",
      "Jest & Supertest",
    ],
  },
];
