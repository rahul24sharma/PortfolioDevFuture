import { useEffect } from 'react'
import { ContactForm } from './components/ContactForm'
import { Header } from './components/Header'
import { HeroVisual } from './components/HeroVisual'
import { IconArrowRight, IconArrowUpRight, IconDownload, IconGithub, IconLinkedIn } from './components/Icons'
import { portfolioData as D } from './data/portfolioData'
import { useReveal } from './hooks/useReveal'
import './App.css'

const SECTIONS = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#approach', label: 'Approach' },
  { href: '#contact', label: 'Contact' },
]

function SectionHead({ eyebrow, title, lede, id }) {
  return (
    <div className="section-head" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {lede ? <p className="section-lede">{lede}</p> : null}
    </div>
  )
}

function Stack({ items }) {
  return (
    <ul className="stack" aria-label="Technologies">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function Hero() {
  const h = D.hero
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">{h.eyebrow}</p>
          <h1 id="hero-title" className="hero__title">
            {h.headline.before}
            <span className="gradient-text">{h.headline.highlight}</span>
            {h.headline.after}
          </h1>
          <p className="hero__lede">{h.lede}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#work">
              See my work <IconArrowRight />
            </a>
            <a className="btn btn--ghost" href="#contact">
              Get in touch
            </a>
            <span className="hero__socials">
              <a className="icon-btn" href={D.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <IconLinkedIn />
              </a>
              <a className="icon-btn" href={D.links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <IconGithub />
              </a>
            </span>
          </div>
          <p className="hero__status">
            <span className="status-dot" aria-hidden />
            {h.availability}
          </p>
        </div>
        <HeroVisual />
      </div>

      <div className="container">
        <ul className="stats" aria-label="Highlights">
          {D.stats.map((s) => (
            <li key={s.label} className="stats__item">
              <span className="stats__value">{s.value}</span>
              <span className="stats__label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProjectImage({ p, sizes }) {
  return (
    <img
      src={p.image}
      alt={`Screenshot of ${p.title}`}
      width={p.imageWidth}
      height={p.imageHeight}
      loading="lazy"
      decoding="async"
      sizes={sizes}
    />
  )
}

function Work() {
  const w = D.work
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <SectionHead id="work-title" eyebrow={w.eyebrow} title={w.title} lede={w.lede} />

        <div className="featured">
          {w.featured.map((p, i) => (
            <article key={p.title} className={`feature ${i % 2 ? 'feature--flip' : ''}`} data-reveal>
              <a className="feature__media" href={p.link} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden>
                <ProjectImage p={p} sizes="(min-width: 960px) 56vw, 100vw" />
              </a>
              <div className="feature__body">
                <p className="feature__meta">
                  <span>{p.kind}</span>
                  <span aria-hidden>·</span>
                  <span>{p.year}</span>
                </p>
                <h3 className="feature__title">{p.title}</h3>
                <p className="feature__summary">{p.summary}</p>
                <Stack items={p.stack} />
                <a className="text-link" href={p.link} target="_blank" rel="noreferrer">
                  View on {p.linkLabel} <IconArrowUpRight />
                </a>
              </div>
            </article>
          ))}
        </div>

        <h3 className="subhead" data-reveal>
          More projects
        </h3>
        <ul className="cards">
          {w.more.map((p) => (
            <li key={p.title} className="card" data-reveal>
              <a href={p.link} target="_blank" rel="noreferrer" className="card__link">
                <span className="card__media">
                  <ProjectImage p={p} sizes="(min-width: 960px) 30vw, 100vw" />
                </span>
                <span className="card__body">
                  <span className="card__kind">{p.kind}</span>
                  <span className="card__title">
                    {p.title} <IconArrowUpRight />
                  </span>
                  <span className="card__summary">{p.summary}</span>
                  <span className="card__stack">{p.stack.join(' · ')}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Experience() {
  const x = D.experience
  return (
    <section id="experience" className="section section--alt" aria-labelledby="experience-title">
      <div className="container">
        <SectionHead id="experience-title" eyebrow={x.eyebrow} title={x.title} />

        <ol className="timeline">
          {x.roles.map((r) => (
            <li key={`${r.company}-${r.role}`} className={`role ${r.current ? 'role--current' : ''}`} data-reveal>
              <div className="role__when">
                <span>{r.period}</span>
                {r.current ? <span className="role__badge">Current</span> : null}
              </div>
              <div className="role__body">
                <h3 className="role__title">{r.role}</h3>
                <p className="role__company">
                  {r.company}
                  <span className="role__parent"> · {r.parent}</span>
                </p>
                <ul className="role__bullets">
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <Stack items={r.tags} />
              </div>
            </li>
          ))}
        </ol>

        <h3 className="subhead" data-reveal>
          Education
        </h3>
        <ul className="education">
          {x.education.map((e) => (
            <li key={e.school} className="education__item" data-reveal>
              <span className="education__period">{e.period}</span>
              <span className="education__degree">{e.degree}</span>
              <span className="education__school">{e.school}</span>
              <span className="education__note">{e.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Approach() {
  const a = D.approach
  return (
    <section id="approach" className="section" aria-labelledby="approach-title">
      <div className="container">
        <SectionHead id="approach-title" eyebrow={a.eyebrow} title={a.title} />
        <ul className="capabilities">
          {a.capabilities.map((c, i) => (
            <li key={c.title} className="capability" data-reveal>
              <span className="capability__index">0{i + 1}</span>
              <h3 className="capability__title">{c.title}</h3>
              <p className="capability__body">{c.body}</p>
              <Stack items={c.tags} />
            </li>
          ))}
        </ul>

        <h3 className="subhead" data-reveal>
          Principles I work by
        </h3>
        <ul className="principles">
          {a.principles.map((p) => (
            <li key={p.title} className="principle" data-reveal>
              <h4 className="principle__title">{p.title}</h4>
              <p className="principle__body">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Contact() {
  const c = D.contact
  return (
    <section id="contact" className="section section--contact" aria-labelledby="contact-title">
      <div className="container contact">
        <div className="contact__intro" data-reveal>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="contact-title" className="section-title">
            {c.title}
          </h2>
          <p className="section-lede">{c.lede}</p>
          <ul className="contact__links">
            <li>
              <a href={D.links.linkedin} target="_blank" rel="noreferrer">
                <IconLinkedIn /> LinkedIn <IconArrowUpRight className="contact__arrow" />
              </a>
            </li>
            <li>
              <a href={D.links.github} target="_blank" rel="noreferrer">
                <IconGithub /> GitHub <IconArrowUpRight className="contact__arrow" />
              </a>
            </li>
            <li>
              <a href={D.links.resume} target="_blank" rel="noreferrer">
                <IconDownload /> Résumé (PDF) <IconArrowUpRight className="contact__arrow" />
              </a>
            </li>
          </ul>
        </div>
        <div className="contact__form" data-reveal>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}

export default function App() {
  useReveal()

  useEffect(() => {
    document.title = D.siteTitle
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header sections={SECTIONS} />
      <main id="main">
        <span id="top" />
        <Hero />
        <Work />
        <Experience />
        <Approach />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>
            © {new Date().getFullYear()} {D.name}
          </p>
          <p className="site-footer__hint">
            Built with React &amp; three.js · Press <kbd>⌘</kbd> <kbd>K</kbd> to navigate
          </p>
        </div>
      </footer>
    </>
  )
}
