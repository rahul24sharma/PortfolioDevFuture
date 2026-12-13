import { portfolioData as D } from './portfolioData'

/**
 * Scripted "MCP" conversations for the hero console.
 * Every answer is assembled from portfolioData — no live model, nothing invented.
 *
 * Each script: { id, prompt, keywords, calls: [{ tool, args, result }], answer, blocks }
 *   blocks: rich UI rendered under the answer — see Console.jsx `Block`.
 */

const current = D.experience.roles.find((r) => r.current)

const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]))

export const SERVER_NAME = 'rahul-sharma'

export const TOOLS = [
  'profile.get_summary',
  'resume.get_role',
  'resume.list_roles',
  'resume.get_metrics',
  'resume.get_education',
  'projects.list',
  'notes.get_principles',
  'contact.get_channels',
]

export const SCRIPTS = [
  {
    id: 'now',
    prompt: 'What does Rahul do?',
    keywords: ['do', 'now', 'current', 'job', 'role', 'quantumblack', 'mckinsey', 'mcp', 'claude', 'who', 'about', 'work at'],
    calls: [
      {
        tool: 'profile.get_summary',
        args: {},
        result: { name: D.name, headline: D.hero.eyebrow, status: D.hero.availability },
      },
      {
        tool: 'resume.get_role',
        args: { current: true },
        result: pick(current, ['role', 'company', 'period', 'tags']),
      },
    ],
    answer: `Rahul is a ${current.role} at ${current.company}, in ${current.parent}, the firm’s AI arm. He builds Model Context Protocol (MCP) servers that connect Claude to a tool pulling information from several data sources at once, so people can ask questions in plain language and get answers grounded in real data. Kind of like this page.`,
    blocks: [{ type: 'role', role: current }],
  },
  {
    id: 'built',
    prompt: 'Show me something he built',
    keywords: ['built', 'build', 'project', 'projects', 'github', 'pulsepay', 'payment', 'legal', 'demo', 'portfolio', 'side', 'code', 'made'],
    calls: [
      {
        tool: 'projects.list',
        args: { featured: true },
        result: D.work.featured.map((p) => pick(p, ['title', 'kind', 'year', 'stack'])),
      },
    ],
    answer: `Two highlights. PulsePay is a payments platform where Java services publish to Kafka for audit and reconciliation. Legal Document Intelligence uses the OpenAI API for document intake and retrieval. There are ${D.work.more.length} more in the Work section below.`,
    blocks: [{ type: 'projects', projects: D.work.featured }],
  },
  {
    id: 'impact',
    prompt: "What's his track record?",
    keywords: ['track', 'record', 'impact', 'metric', 'metrics', 'numbers', 'experience', 'webcraft', 'kafka', 'years', 'results', 'resume', 'cv', 'history'],
    calls: [
      { tool: 'resume.get_metrics', args: {}, result: D.stats },
      {
        tool: 'resume.list_roles',
        args: { limit: 3 },
        result: D.experience.roles.map((r) => pick(r, ['role', 'company', 'period'])),
      },
    ],
    answer:
      'Before QuantumBlack, Rahul spent nearly two years at WebCraft IT building Java, React and Kafka systems. The numbers he can point to:',
    blocks: [{ type: 'stats', stats: D.stats }, { type: 'roles', roles: D.experience.roles }],
  },
  {
    id: 'how',
    prompt: 'How does he work?',
    keywords: ['how', 'approach', 'principle', 'principles', 'philosophy', 'values', 'style', 'think', 'engineering'],
    calls: [{ tool: 'notes.get_principles', args: {}, result: D.approach.principles.map((p) => p.title) }],
    answer: 'A few defaults he sticks to:',
    blocks: [{ type: 'principles', principles: D.approach.principles }],
  },
  {
    id: 'study',
    prompt: 'Where did he study?',
    keywords: ['study', 'studied', 'education', 'degree', 'northeastern', 'university', 'school', 'gpa', 'masters', 'ms', 'college'],
    hidden: true,
    calls: [{ tool: 'resume.get_education', args: {}, result: D.experience.education }],
    answer: `An MS in Information Systems from Northeastern University (GPA 3.7, 2024–2026), after a BE in Computer Science from RGPV University.`,
    blocks: [],
  },
  {
    id: 'contact',
    prompt: 'How do I reach him?',
    keywords: ['contact', 'reach', 'email', 'hire', 'hiring', 'linkedin', 'talk', 'available', 'message', 'call', 'connect', 'touch'],
    calls: [
      {
        tool: 'contact.get_channels',
        args: {},
        result: { form: '#contact', linkedin: D.links.linkedin, github: D.links.github, resume: D.links.resume },
      },
    ],
    answer: "The fastest way is the form at the bottom of the page, which emails him directly. He's also on LinkedIn.",
    blocks: [{ type: 'contact' }],
  },
]

const FALLBACK = {
  id: 'fallback',
  calls: [{ tool: 'tools.list', args: {}, result: TOOLS }],
  answer:
    "I don't have a tool for that one. This demo only answers from Rahul's résumé data. Try one of the suggestions, or ask about his role, projects, track record, education or how to contact him.",
  blocks: [],
}

/** Very small intent matcher: pick the script whose keywords best match the question. */
export function matchScript(question) {
  const words = question.toLowerCase().replace(/[^a-z0-9\s']/g, ' ')
  let best = null
  let bestScore = 0
  for (const s of SCRIPTS) {
    const score = s.keywords.reduce((n, k) => n + (` ${words} `.includes(` ${k} `) ? 1 : 0), 0)
    if (score > bestScore) {
      best = s
      bestScore = score
    }
  }
  return best ?? FALLBACK
}

