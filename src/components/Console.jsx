import { useCallback, useEffect, useRef, useState } from "react";
import { portfolioData as D } from "../data/portfolioData";
import {
  SCRIPTS,
  SERVER_NAME,
  TOOLS,
  matchScript,
} from "../data/consoleScript";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconDownload,
  IconLinkedIn,
} from "./Icons";

const CALL_MS = 520;
const CHARS_PER_TICK = 4;
const TICK_MS = 16;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function formatArgs(args) {
  return Object.entries(args)
    .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
    .join(", ");
}

function countOf(n = 1) {
  return `${n} ${n === 1 ? "result" : "results"}`;
}

/* ——— Rich answer blocks ——————————————————————————————————————— */

function Block({ block }) {
  switch (block.type) {
    case "role": {
      const r = block.role;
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
      );
    }
    case "projects":
      return (
        <ul className="cblock cblock--projects">
          {block.projects.map((p) => (
            <li key={p.title}>
              <a
                href={p.link}
                target="_blank"
                rel="noreferrer"
                className="cproj"
              >
                <img
                  src={p.image}
                  alt=""
                  width={p.imageWidth}
                  height={p.imageHeight}
                  loading="lazy"
                  decoding="async"
                />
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
      );
    case "stats":
      return (
        <ul className="cblock cblock--stats">
          {block.stats.map((s) => (
            <li key={s.label}>
              <span className="cstat__value">{s.value}</span>
              <span className="cstat__label">{s.label}</span>
            </li>
          ))}
        </ul>
      );
    case "roles":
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
      );
    case "principles":
      return (
        <ol className="cblock cblock--principles">
          {block.principles.map((p) => (
            <li key={p.title}>
              <strong>{p.title}.</strong> {p.body}
            </li>
          ))}
        </ol>
      );
    case "contact":
      return (
        <div className="cblock cblock--contact">
          <a className="btn btn--small btn--primary" href="#contact">
            Open contact form <IconArrowRight />
          </a>
          <a
            className="btn btn--small btn--ghost"
            href={D.links.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            <IconLinkedIn /> LinkedIn
          </a>
          <a
            className="btn btn--small btn--ghost"
            href={D.links.resume}
            target="_blank"
            rel="noreferrer"
          >
            <IconDownload /> Résumé
          </a>
        </div>
      );
    default:
      return null;
  }
}

/* ——— One question → tool calls → answer ———————————————————————— */

/** API tool names use "_" (resume_get_role); show them MCP-style (resume.get_role). */
const displayName = (name) =>
  name.includes(".") ? name : name.replace("_", ".");

function Turn({ turn }) {
  const { prompt, calls, answer, phase, blocks, note } = turn;
  return (
    <div className="turn">
      <p className="turn__user">
        <span className="visually-hidden">You asked: </span>
        {prompt}
      </p>
      {calls.length ? (
        <ol className="turn__calls" aria-label="Tool calls">
          {calls.map((c) => (
            <li
              key={c.id}
              className={`call ${c.done ? "call--done" : ""} ${c.error ? "call--error" : ""}`}
            >
              <span className="call__icon" aria-hidden>
                {c.done ? (c.error ? "!" : "✓") : ""}
              </span>
              <code className="call__sig">
                <span className="call__tool">{displayName(c.name)}</span>(
                {formatArgs(c.input || {})})
              </code>
              <span className="call__meta">
                {c.done ? (c.error ? "error" : countOf(c.count)) : "calling…"}
              </span>
              {c.done && c.result !== undefined ? (
                <details className="call__result">
                  <summary>result</summary>
                  <pre>{JSON.stringify(c.result, null, 2)}</pre>
                </details>
              ) : null}
            </li>
          ))}
        </ol>
      ) : phase === "calling" ? (
        <p className="turn__thinking">Thinking…</p>
      ) : null}
      {answer ? (
        <p className="turn__answer">
          {answer}
          {phase === "answering" ? (
            <span className="turn__caret" aria-hidden />
          ) : null}
        </p>
      ) : null}
      {note ? <p className="turn__note">{note}</p> : null}
      {phase === "done" && blocks.length ? (
        <div className="turn__blocks">
          {blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ——— Console ——————————————————————————————————————————————————— */

class LiveUnavailable extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Live answers need ANTHROPIC_API_KEY on the server, so they are opt-in at build time
 * (VITE_LIVE_CONSOLE=true). Otherwise the console is a scripted demo and never calls /api/chat.
 */
const LIVE_ENABLED = import.meta.env.VITE_LIVE_CONSOLE === "true";

export function Console() {
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [question, setQuestion] = useState("");
  /** null = not tried yet, true = working, false = unavailable (use the script) */
  const [live, setLive] = useState(LIVE_ENABLED ? null : false);
  const liveRef = useRef(LIVE_ENABLED);
  const timers = useRef(new Set());
  const bodyRef = useRef(null);
  const nextId = useRef(0);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  const later = useCallback((fn, ms) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }, []);

  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach((t) => window.clearTimeout(t));
      set.clear();
    };
  }, []);

  const addTurn = useCallback((prompt, extra = {}) => {
    const id = nextId.current++;
    setTurns((ts) => [
      ...ts,
      {
        id,
        prompt,
        calls: [],
        answer: "",
        phase: "calling",
        blocks: [],
        note: "",
        ...extra,
      },
    ]);
    const update = (fn) =>
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...fn(t) } : t)));
    return update;
  }, []);

  /** Replay a scripted answer (used for the opening question and as the offline fallback). */
  const playScript = useCallback(
    (update, script, note = "") =>
      new Promise((resolve) => {
        const calls = script.calls.map((c, i) => ({
          id: `s${i}`,
          name: c.tool,
          input: c.args,
          result: c.result,
          count: Array.isArray(c.result) ? c.result.length : 1,
        }));
        if (prefersReducedMotion()) {
          update(() => ({
            calls: calls.map((c) => ({ ...c, done: true })),
            answer: script.answer,
            phase: "done",
            blocks: script.blocks,
            note,
          }));
          return resolve();
        }
        const step = (i) => {
          update((t) => ({
            calls: [
              ...t.calls.map((c) => ({ ...c, done: true })),
              ...(i < calls.length ? [calls[i]] : []),
            ],
          }));
          if (i < calls.length) later(() => step(i + 1), CALL_MS);
          else later(() => stream(0), 200);
        };
        const stream = (chars) => {
          const n = Math.min(script.answer.length, chars + CHARS_PER_TICK);
          const done = n >= script.answer.length;
          update(() => ({
            answer: script.answer.slice(0, n),
            phase: done ? "done" : "answering",
            ...(done ? { blocks: script.blocks, note } : {}),
          }));
          if (done) resolve();
          else later(() => stream(n), TICK_MS);
        };
        step(0);
      }),
    [later],
  );

  /** Ask Claude via /api/chat and render its real tool calls and answer as they stream in. */
  const askLive = useCallback(async (prompt, update) => {
    const history = turnsRef.current
      .filter((t) => t.phase === "done" && t.answer && !t.failed)
      .slice(-3)
      .map((t) => ({ q: t.prompt, a: t.answer }));

    let res;
    try {
      res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: prompt, history }),
      });
    } catch {
      throw new LiveUnavailable(0, "network");
    }
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !res.body || !type.includes("ndjson")) {
      const json = await res.json().catch(() => ({}));
      throw new LiveUnavailable(res.status, json.error);
    }

    let started = false;
    const handle = (ev) => {
      switch (ev.type) {
        case "tool_call":
          started = true;
          update((t) => ({
            calls: [...t.calls, { id: ev.id, name: ev.name, input: ev.input }],
          }));
          break;
        case "tool_result":
          update((t) => ({
            calls: t.calls.map((c) =>
              c.id === ev.id
                ? {
                    ...c,
                    done: true,
                    count: ev.count,
                    result: ev.result,
                    error: ev.error,
                  }
                : c,
            ),
          }));
          break;
        case "text":
          started = true;
          update((t) => ({ answer: t.answer + ev.delta, phase: "answering" }));
          break;
        case "blocks":
          update(() => ({ blocks: ev.blocks }));
          break;
        case "done":
          update(() => ({ phase: "done" }));
          break;
        case "error":
          if (!started) throw new LiveUnavailable(502, ev.message);
          update(() => ({
            phase: "done",
            note: `${ev.message} The answer may be incomplete.`,
            failed: true,
          }));
          break;
      }
    };

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (line) handle(JSON.parse(line));
      }
    }
    update((t) => (t.phase === "done" ? {} : { phase: "done" }));
  }, []);

  const ask = useCallback(
    async (prompt, script) => {
      setBusy(true);
      const update = addTurn(prompt);
      try {
        if (!liveRef.current) {
          await playScript(update, script ?? matchScript(prompt));
          return;
        }
        try {
          await askLive(prompt, update);
          setLive(true);
        } catch (err) {
          if (!(err instanceof LiveUnavailable)) throw err;
          // Not deployed / not configured / network: stop trying for this visit.
          if (err.status !== 429) {
            liveRef.current = false;
            setLive(false);
          }
          update(() => ({ calls: [], answer: "", phase: "calling" }));
          const note =
            err.status === 429
              ? "Too many live questions right now, so this is a pre-written answer from the same data."
              : "Live answers are unavailable, so this is a pre-written answer from the same data.";
          await playScript(update, script ?? matchScript(prompt), note);
        }
      } catch {
        update(() => ({
          phase: "done",
          note: "Something went wrong. Try again in a moment.",
          failed: true,
        }));
      } finally {
        setBusy(false);
      }
    },
    [addTurn, askLive, playScript],
  );

  // Open with a pre-written answer so the hero is never empty and page views cost nothing.
  useEffect(() => {
    const first = SCRIPTS[0];
    later(() => {
      const update = addTurn(first.prompt);
      playScript(update, first);
    }, 450);
  }, [later, addTurn, playScript]);

  // Keep the newest output in view — scrolls the console only, never the page.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns]);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setQuestion("");
    ask(q);
  };

  const asked = new Set(turns.map((t) => t.prompt));
  const suggestions = SCRIPTS.filter((s) => !s.hidden);

  return (
    <div
      className="console"
      role="region"
      aria-label={
        LIVE_ENABLED
          ? "Ask about Rahul — answered by Claude"
          : "Ask about Rahul"
      }
    >
      <div className="console__bar">
        <span className="console__server">
          <span
            className={`console__dot ${LIVE_ENABLED && live === false ? "console__dot--off" : ""}`}
            aria-hidden
          />
          {SERVER_NAME}
          <span className="console__sep" aria-hidden>
            ·
          </span>
          MCP server
        </span>
        <span className="console__tools">
          {!LIVE_ENABLED
            ? `${TOOLS.length} tools · demo`
            : live === false
              ? "scripted mode"
              : `Claude · ${TOOLS.length} tools`}
        </span>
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
            className={`chip ${asked.has(s.prompt) ? "chip--asked" : ""}`}
            onClick={() => !busy && ask(s.prompt, s)}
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
          placeholder="Ask anything about his work…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
        />
        <button
          type="submit"
          className="console__send"
          disabled={busy || !question.trim()}
          aria-label="Ask"
        >
          <IconArrowRight />
        </button>
      </form>
      <p className="console__note">
        {!LIVE_ENABLED
          ? "A scripted demo: answers are pre-written from Rahul’s résumé data and matched to your question."
          : live === false
            ? "Live answers are off right now, so these are pre-written from Rahul’s résumé data."
            : "Answers by Claude, which can only see Rahul’s résumé data, through the tools shown. The first answer is pre-written."}
      </p>
    </div>
  );
}
