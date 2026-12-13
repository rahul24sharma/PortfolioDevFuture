/**
 * Tools Claude can call to answer questions about Rahul.
 * Every tool reads src/data/portfolioData.js — the same data the page renders —
 * so the model can only answer from what's actually on the site.
 *
 * Files in api/ starting with "_" are not deployed as routes by Vercel.
 */
import { portfolioData as D } from '../src/data/portfolioData.js'

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]))
const allProjects = () => [...D.work.featured.map((p) => ({ ...p, featured: true })), ...D.work.more]
const publicProject = (p) => pick(p, ['title', 'kind', 'year', 'summary', 'stack', 'link', 'featured'])

/** Tool definitions sent to the API. Names use "_" (API rule); the UI shows them as "resume.get_role". */
export const TOOL_DEFS = [
  {
    name: 'profile_get_summary',
    description: 'Get Rahul’s headline, current status and a one-paragraph introduction. Use for general "who is he / what does he do" questions.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'resume_get_role',
    description:
      'Get full details (title, company, dates, responsibilities, technologies) of one or more roles. With current=true returns his current job. With company, returns roles at a company whose name contains that text.',
    input_schema: {
      type: 'object',
      properties: {
        current: { type: 'boolean', description: 'Only the current role.' },
        company: { type: 'string', description: 'Case-insensitive company name filter, e.g. "WebCraft".' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'resume_list_roles',
    description: 'List every role in his work history, newest first, with responsibilities.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'resume_get_metrics',
    description: 'Get the quantified results from his work (throughput, latency, reliability) and his GPA.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'resume_get_education',
    description: 'Get his degrees, schools, dates and coursework.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'projects_list',
    description:
      'List projects he has built, with summary, tech stack and link. featured=true returns only the highlighted ones. technology filters by a stack item (e.g. "Kafka").',
    input_schema: {
      type: 'object',
      properties: {
        featured: { type: 'boolean' },
        technology: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'notes_get_principles',
    description: 'Get how he works: his capability areas and the engineering principles he follows.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'contact_get_channels',
    description: 'Get the ways to contact Rahul (contact form, LinkedIn, GitHub, résumé PDF).',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
].map((t) => ({ ...t, eager_input_streaming: true }))

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)

/** Validate the (tolerantly parsed) input against the tool's schema. Returns an error string or null. */
export function validateInput(name, input) {
  const def = TOOL_DEFS.find((t) => t.name === name)
  if (!def) return `Unknown tool: ${name}`
  if (!isObj(input)) return 'Input must be an object.'
  const props = def.input_schema.properties
  for (const [k, v] of Object.entries(input)) {
    if (!(k in props)) return `Unexpected argument: ${k}`
    if (typeof v !== props[k].type) return `Argument ${k} must be a ${props[k].type}.`
    if (typeof v === 'string' && v.length > 80) return `Argument ${k} is too long.`
  }
  return null
}

/** Run a tool. Returns { result, block } — block is the UI card the page shows for it (or null). */
export function runTool(name, input = {}) {
  switch (name) {
    case 'profile_get_summary':
      return {
        result: { name: D.name, headline: D.hero.eyebrow, status: D.hero.availability, intro: D.hero.lede },
        block: null,
      }
    case 'resume_get_role': {
      let roles = D.experience.roles
      if (input.current) roles = roles.filter((r) => r.current)
      if (input.company) roles = roles.filter((r) =>
          `${r.company} ${r.parent}`.toLowerCase().includes(input.company.toLowerCase()),
        )
      return { result: roles, block: roles[0] ? { type: 'role', role: roles[0] } : null }
    }
    case 'resume_list_roles':
      return { result: D.experience.roles, block: { type: 'roles', roles: D.experience.roles } }
    case 'resume_get_metrics':
      return { result: D.stats, block: { type: 'stats', stats: D.stats } }
    case 'resume_get_education':
      return { result: D.experience.education, block: null }
    case 'projects_list': {
      let list = allProjects()
      if (input.featured) list = list.filter((p) => p.featured)
      if (input.technology) {
        const t = input.technology.toLowerCase()
        list = list.filter((p) => p.stack.some((s) => s.toLowerCase().includes(t)))
      }
      return {
        result: list.map(publicProject),
        block: list.length ? { type: 'projects', projects: list.slice(0, 4) } : null,
      }
    }
    case 'notes_get_principles':
      return {
        result: { capabilities: D.approach.capabilities, principles: D.approach.principles },
        block: { type: 'principles', principles: D.approach.principles },
      }
    case 'contact_get_channels':
      return {
        result: { contact_form: 'Bottom of this page (#contact)', ...D.links },
        block: { type: 'contact' },
      }
    default:
      throw new Error(`Unknown tool: ${name}`)
  }
}
