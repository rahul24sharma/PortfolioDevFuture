import { useCallback, useEffect, useRef, useState } from 'react'
import { portfolioData as D } from '../data/portfolioData'
import { SCRIPTS, SERVER_NAME, TOOLS, matchScript } from '../data/consoleScript'
import { IconArrowRight, IconArrowUpRight, IconDownload, IconLinkedIn } from './Icons'

const CALL_MS = 520
const CHARS_PER_TICK = 4
const TICK_MS = 16

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function formatArgs(args) {
  return Object.entries(args)
    .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
    .join(', ')
}

function countOf(result) {
  const n = Array.isArray(result) ? result.length : 1
  return `${n} ${n === 1 ? 'result' : 'results'}`
}

/* ——— Rich answer blocks ——————————————————————————————————————— */

function Block({ block }) {
  switch (block.type) {
    case 'role': {
      const r = block.role
      return (
        <div className="cblock cblock--role">
          <div className="cblock__row">
            <span className="cblock__title">{r.role}</span>
            <span className="cblock__badge">{r.period}</span>
          </div>
          <p className="cblock__sub">
            {r.company} · {r.parent}
          </p>
          <ul className="cblock__tags">
            {r.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a className="cblock__link" href="#experience">
            Full experience <IconArrowRight />
          </a>
        </div>
      )
    }
    case 'projects':
      return (
        <ul className="cblock cblock--projects">
          {block.projects.map((p) => (
            <li key={p.title}>
              <a href={p.link} target="_blank" rel="noreferrer" className="cproj">
                <img src={p.image} alt="" width={p.imageWidth} height={p.imageHeight} loading="lazy" decoding="async" />
                <span className="cproj__body">
                  <span className="cproj__title">
                    {p.title} <IconArrowUpRight />
                  </span>
                  <span className="cproj__kind">{p.kind}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )
    case 'stats':
      return (
        <ul className="cblock cblock--stats">
          {block.stats.map((s) => (
            <li key={s.label}>
              <span className="cstat__value">{s.value}</span>
              <span className="cstat__label">{s.label}</span>
            </li>
          ))}
        </ul>
      )
    case 'roles':
      return (
        <ol className="cblock cblock--roles">
          {block.roles.map((r) => (
            <li key={`${r.company}-${r.role}`}>
              <span className="croles__period">{r.period}</span>
              <span>
                <strong>{r.role}</strong>, {r.company}
              </span>
            </li>
          ))}
        </ol>
      )
    case 'principles':
      return (
        <ol className="cblock cblock--principles">
          {block.principles.map((p) => (
            <li key={p.title}>
              <strong>{p.title}.</strong> {p.body}
            </li>
          ))}
        </ol>
      )
    case 'contact':
      return (
        <div className="cblock cblock--contact">
          <a className="btn btn--small btn--primary" href="#contact">
            Open contact form <IconArrowRight />
          </a>
          <a className="btn btn--small btn--ghost" href={D.links.linkedin} target="_blank" rel="noreferrer">
            <IconLinkedIn /> LinkedIn
          </a>
          <a className="btn btn--small btn--ghost" href={D.links.resume} target="_blank" rel="noreferrer">
            <IconDownload /> Résumé
          </a>
        </div>
      )
    default:
      return null
  }
}

/* ——— One question → tool calls → answer ———————————————————————— */

function Turn({ turn }) {
  const { prompt, script, phase, callsDone, chars } = turn
  const visibleCalls = script.calls.slice(0, Math.min(script.calls.length, callsDone + 1))
  return (
    <div className="turn">
      <p className="turn__user">
        <span className="visually-hidden">You asked: </span>
        {prompt}
      </p>
      <ol className="turn__calls" aria-label="Tool calls">
        {visibleCalls.map((c, i) => {
          const done = i < callsDone
          return (
            <li key={c.tool} className={`call ${done ? 'call--done' : ''}`}>
              <span className="call__icon" aria-hidden>
                {done ? '✓' : ''}
              </span>
              <code className="call__sig">
                <span className="call__tool">{c.tool}</span>({formatArgs(c.args)})
              </code>
              <span className="call__meta">{done ? countOf(c.result) : 'calling…'}</span>
              {done ? (
                <details className="call__result">
                  <summary>result</summary>
                  <pre>{JSON.stringify(c.result, null, 2)}</pre>
                </details>
              ) : null}
            </li>
          )
        })}
      </ol>
      {phase !== 'calling' ? (
        <p className="turn__answer">
          {script.answer.slice(0, chars)}
          {phase === 'answering' ? <span className="turn__caret" aria-hidden /> : null}
        </p>
      ) : null}
      {phase === 'done' && script.blocks.length ? (
        <div className="turn__blocks">
          {script.blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

/* ——— Console ——————————————————————————————————————————————————— */

export function Console() {
  const [turns, setTurns] = useState([])
  const [busy, setBusy] = useState(false)
  const [question, setQuestion] = useState('')
  const timers = useRef(new Set())
  const bodyRef = useRef(null)
  const nextId = useRef(0)

  const later = useCallback((fn, ms) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t)
      fn()
    }, ms)
    timers.current.add(t)
  }, [])

  useEffect(() => {
    const set = timers.current
    return () => {
      set.forEach((t) => window.clearTimeout(t))
      set.clear()
    }
  }, [])

  const run = useCallback(
    (prompt, script) => {
      const id = nextId.current++
      const update = (patch) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)))

      if (prefersReducedMotion()) {
        setTurns((ts) => [
          ...ts,
          { id, prompt, script, phase: 'done', callsDone: script.calls.length, chars: script.answer.length },
        ])
        return
      }

      setBusy(true)
      setTurns((ts) => [...ts, { id, prompt, script, phase: 'calling', callsDone: 0, chars: 0 }])

      const finishCall = (i) => {
        update({ callsDone: i + 1 })
        if (i + 1 < script.calls.length) later(() => finishCall(i + 1), CALL_MS)
        else later(streamAnswer, 220)
      }
      let chars = 0
      const streamAnswer = () => {
        chars = Math.min(script.answer.length, chars + CHARS_PER_TICK)
        const done = chars >= script.answer.length
        update({ phase: done ? 'done' : 'answering', chars })
        if (done) setBusy(false)
        else later(streamAnswer, TICK_MS)
      }
      later(() => finishCall(0), CALL_MS)
    },
    [later],
  )

  // Start with the most useful question so the hero is never empty.
  useEffect(() => {
    later(() => run(SCRIPTS[0].prompt, SCRIPTS[0]), 450)
  }, [later, run])

  // Keep the newest output in view — scrolls the console only, never the page.
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [turns])

  const ask = (prompt, script) => {
    if (busy) return
    run(prompt, script ?? matchScript(prompt))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const q = question.trim()
    if (!q) return
    setQuestion('')
    ask(q)
  }

  const asked = new Set(turns.map((t) => t.script.id))
  const suggestions = SCRIPTS.filter((s) => !s.hidden)

  return (
    <div className="console" role="region" aria-label="Ask about Rahul — interactive demo">
      <div className="console__bar">
        <span className="console__server">
          <span className="console__dot" aria-hidden />
          {SERVER_NAME}
          <span className="console__sep" aria-hidden>
            ·
          </span>
          MCP server
        </span>
        <span className="console__tools">{TOOLS.length} tools</span>
      </div>

      <div className="console__body" ref={bodyRef} aria-live="polite">
        {turns.map((t) => (
          <Turn key={t.id} turn={t} />
        ))}
      </div>

      <div className="console__suggest" aria-label="Suggested questions">
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`chip ${asked.has(s.id) ? 'chip--asked' : ''}`}
            onClick={() => ask(s.prompt, s)}
            disabled={busy}
          >
            {s.prompt}
          </button>
        ))}
      </div>

      <form className="console__input" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor="console-q">
          Ask a question about Rahul
        </label>
        <input
          id="console-q"
          type="text"
          autoComplete="off"
          placeholder="Ask about his role, projects, education…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={160}
        />
        <button type="submit" className="console__send" disabled={busy || !question.trim()} aria-label="Ask">
          <IconArrowRight />
        </button>
      </form>
      <p className="console__note">Scripted demo · answers come from Rahul’s résumé data, not a live model.</p>
    </div>
  )
}
