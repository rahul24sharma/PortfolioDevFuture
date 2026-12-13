/**
 * All site copy lives here. Edit this file to update the portfolio.
 *
 * Images: public/images/*.webp (1200px wide). Résumé: public/Rahul_Sharma.pdf
 */
export const portfolioData = {
  name: 'Rahul Sharma',
  initials: 'RS',
  siteTitle: 'Rahul Sharma — Software Engineer, AI Integration',
  metaDescription:
    'Rahul Sharma is a software engineer at QuantumBlack, AI by McKinsey, building MCP servers and integrations that connect AI to real-world data.',

  hero: {
    eyebrow: 'Software Engineer · QuantumBlack, AI by McKinsey',
    /** Rendered as: before + <gradient>highlight</gradient> + after */
    headline: {
      before: 'I build the systems that let ',
      highlight: 'AI work with real data',
      after: '.',
    },
    lede:
      "I'm Rahul Sharma. At QuantumBlack, AI by McKinsey, I build Model Context Protocol (MCP) servers that connect Claude to information from many sources at once. Before that, I shipped Java, TypeScript and Python systems handling tens of thousands of daily transactions.",
    availability: 'Currently at QuantumBlack · open to conversations',
  },

  /** Proof points shown under the hero — keep these in sync with the résumé. */
  stats: [
    { value: '50K+', label: 'daily API transactions supported by modules I built' },
    { value: '~30%', label: 'less peak-time queue backlog after moving to Kafka events' },
    { value: '11 → 5', label: 'failed deployments per quarter after CI/CD rework' },
    { value: '3.7', label: 'GPA, MS Information Systems, Northeastern' },
  ],

  work: {
    eyebrow: 'Selected work',
    title: 'Things I’ve built',
    lede: 'Production-minded side projects across payments, AI and cloud infrastructure.',
    featured: [
      {
        title: 'PulsePay',
        kind: 'Payment processing platform',
        year: '2025',
        summary:
          'A full-stack platform for transaction workflows and operational visibility. REST APIs publish to Kafka for audit and reconciliation, with cross-service consistency checks and performance tuning across Java services and a React/TypeScript dashboard.',
        stack: ['Java', 'Spring Boot', 'Kafka', 'React', 'TypeScript', 'PostgreSQL', 'Redis', 'AWS'],
        image: '/images/payment.webp',
        imageWidth: 1200,
        imageHeight: 648,
        link: 'https://github.com/rahul24sharma',
        linkLabel: 'GitHub',
      },
      {
        title: 'Legal Document Intelligence',
        kind: 'LLM-powered document platform',
        year: '2025',
        summary:
          'Document intake, processing and retrieval workflows backed by the OpenAI API. PostgreSQL-backed APIs with validation, observable processing steps and query design focused on performance.',
        stack: ['Python', 'Next.js', 'TypeScript', 'Node.js', 'OpenAI API', 'PostgreSQL', 'AWS'],
        image: '/images/ai.webp',
        imageWidth: 723,
        imageHeight: 388,
        link: 'https://github.com/rahul24sharma/AI-Powered-Legal-Document-Intelligence-platform',
        linkLabel: 'GitHub',
      },
    ],
    more: [
      {
        title: 'AI Voice Interview Agent',
        kind: 'Real-time AI voice app',
        summary: 'Mock interviews run by a voice agent that listens, asks follow-ups and gives feedback in real time.',
        stack: ['TypeScript', 'React', 'Voice AI APIs'],
        image: '/images/interview.webp',
        imageWidth: 1200,
        imageHeight: 551,
        link: 'https://full-stack-real-time-ai-voice-agent-interview-platform-tawny.vercel.app/',
        linkLabel: 'Live demo',
      },
      {
        title: 'Fantasy Edge',
        kind: 'Live sports fan platform',
        summary: 'A Next.js fan platform with real-time match data and fantasy insights.',
        stack: ['Next.js', 'TypeScript', 'REST APIs'],
        image: '/images/fantasy.webp',
        imageWidth: 1200,
        imageHeight: 553,
        link: 'https://fantasy-edge-seven.vercel.app/',
        linkLabel: 'Live demo',
      },
      {
        title: 'Cloud-Native Health Tracker',
        kind: 'Infrastructure as code on AWS',
        summary: 'Node.js service deployed with Terraform and Packer behind an ALB with auto scaling and CloudWatch.',
        stack: ['Node.js', 'MySQL', 'Terraform', 'AWS'],
        image: '/images/health.webp',
        imageWidth: 736,
        imageHeight: 552,
        link: 'https://github.com/rahul24sharma/webapp',
        linkLabel: 'GitHub',
      },
    ],
  },

  experience: {
    eyebrow: 'Experience',
    title: 'Where I’ve worked',
    roles: [
      {
        company: 'QuantumBlack, AI by McKinsey',
        parent: 'McKinsey & Company',
        role: 'Software Engineer I',
        period: 'Aug 2026 — Present',
        current: true,
        bullets: [
          'Build Model Context Protocol (MCP) servers that connect an information tool to Claude, so users can ask questions in plain language and get answers drawn from several data sources at once.',
          'Develop the tool’s data-fetching layer, which pulls information from multiple sources and returns it in a consistent, structured form Claude can reason over.',
          'Define the MCP tool interfaces and schemas that shape how Claude discovers and calls the tool.',
        ],
        tags: ['Model Context Protocol', 'Claude', 'LLM tool use', 'Data integration'],
      },
      {
        company: 'WebCraft IT',
        parent: 'Indore, India',
        role: 'Software Engineer',
        period: 'May 2023 — Aug 2024',
        bullets: [
          'Designed and built React and Java Spring Boot modules, including shared framework components, supporting 50K+ daily API transactions.',
          'Moved legacy workflow paths to Kafka-based event processing, cutting peak-time queue backlog by ~30%.',
          'Reduced failed deployments from 11 to 5 per quarter with CI/CD pipelines, Docker and AWS EC2 rollouts; added Redis caching and indexing to keep latency down under peak load.',
        ],
        tags: ['Java', 'Spring Boot', 'React', 'Kafka', 'Redis', 'AWS'],
      },
      {
        company: 'WebCraft IT',
        parent: 'Indore, India',
        role: 'Software Engineer Intern',
        period: 'Dec 2022 — Apr 2023',
        bullets: [
          'Improved REST API responsiveness by ~25% in load tests through Java service optimization and SQL tuning.',
          'Hardened services for burst traffic with rate limiting, retry-safe handling, validation and unit/integration tests.',
        ],
        tags: ['Java', 'SQL', 'React', 'TypeScript'],
      },
    ],
    education: [
      {
        school: 'Northeastern University',
        degree: 'MS, Information Systems',
        period: '2024 — 2026',
        note: 'GPA 3.7 · Distributed systems, databases, algorithms, OO design',
      },
      {
        school: 'RGPV University',
        degree: 'BE, Computer Science & Engineering',
        period: '2019 — 2023',
        note: 'Operating systems, DBMS, design patterns, software engineering',
      },
    ],
  },

  approach: {
    eyebrow: 'Approach',
    title: 'What I do, and how',
    capabilities: [
      {
        title: 'AI integration',
        body: 'Connecting LLMs to the tools and data they need: MCP servers, tool schemas, retrieval and evaluation that hold up outside a demo.',
        tags: ['MCP', 'Claude & OpenAI APIs', 'Tool use', 'RAG', 'Evals'],
      },
      {
        title: 'Backend & distributed systems',
        body: 'Event-driven services and APIs that stay correct under load, with relational data models that age well.',
        tags: ['Java & Spring Boot', 'Python', 'Node.js', 'Kafka', 'PostgreSQL', 'Redis'],
      },
      {
        title: 'Cloud & delivery',
        body: 'Infrastructure as code, CI/CD and observability, so shipping is routine instead of risky.',
        tags: ['AWS', 'Docker', 'Terraform', 'GitHub Actions', 'Observability'],
      },
    ],
    principles: [
      {
        title: 'Relational first',
        body: 'Postgres until proven otherwise. Constraints, migrations and clear queries beat schema drift in production.',
      },
      {
        title: 'Thin edges, explicit boundaries',
        body: 'Keep HTTP and tool layers thin; put business rules in testable services so refactors don’t ripple.',
      },
      {
        title: 'Observability ships with the feature',
        body: 'Logs, metrics and traces go out with the change. Debugging blind in production is a design failure.',
      },
      {
        title: 'Measure before optimizing',
        body: 'I once tuned a hot path while users waited on an N+1 query elsewhere. Now I trace the request first and fix the biggest measured gap.',
      },
    ],
  },

  contact: {
    eyebrow: 'Contact',
    title: 'Let’s talk',
    lede: 'Roles, collaborations, or AI integration and distributed systems in general. Send a note and I’ll get back to you.',
  },

  links: {
    github: 'https://github.com/rahul24sharma',
    linkedin: 'https://www.linkedin.com/in/rsharma84/',
    resume: '/Rahul_Sharma.pdf',
  },
}
