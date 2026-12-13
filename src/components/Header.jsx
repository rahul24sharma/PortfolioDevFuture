import { useEffect, useId, useState } from 'react'
import { useAppPreferences } from '../contexts/AppPreferencesContext.jsx'
import { portfolioData as D } from '../data/portfolioData'
import { CommandPalette } from './CommandPalette'
import { IconClose, IconDownload, IconGithub, IconLinkedIn, IconMenu, IconMoon, IconSun, LogoMark } from './Icons'

function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useAppPreferences()
  const next = resolvedTheme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      {resolvedTheme === 'dark' ? <IconSun /> : <IconMoon />}
    </button>
  )
}

export function Header({ sections }) {
  const menuId = useId()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8)
        ticking = false
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia('(min-width: 860px)')
    const onMq = () => mq.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''} ${open ? 'site-header--open' : ''}`}>
      <div className="site-header__inner container">
        <a href="#top" className="brand" onClick={close}>
          <LogoMark className="brand__mark" />
          <span className="brand__name">{D.name}</span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          {sections.map((s) => (
            <a key={s.href} href={s.href}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <CommandPalette navSections={sections} />
          <ThemeToggle />
          <a className="btn btn--small btn--primary site-header__resume" href={D.links.resume} target="_blank" rel="noreferrer">
            Résumé
          </a>
          <button
            type="button"
            className="icon-btn site-header__menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      <div id={menuId} className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile" className="mobile-menu__nav">
          {sections.map((s) => (
            <a key={s.href} href={s.href} onClick={close}>
              {s.label}
            </a>
          ))}
        </nav>
        <div className="mobile-menu__links">
          <a className="btn btn--primary" href={D.links.resume} target="_blank" rel="noreferrer" onClick={close}>
            <IconDownload /> Résumé
          </a>
          <a className="btn btn--ghost" href={D.links.linkedin} target="_blank" rel="noreferrer" onClick={close}>
            <IconLinkedIn /> LinkedIn
          </a>
          <a className="btn btn--ghost" href={D.links.github} target="_blank" rel="noreferrer" onClick={close}>
            <IconGithub /> GitHub
          </a>
        </div>
      </div>
    </header>
  )
}
