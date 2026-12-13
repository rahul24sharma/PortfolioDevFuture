/** Inline SVG icons — no icon library needed. All decorative (aria-hidden). */
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function IconLinkedIn({ className = '' }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

export function IconGithub({ className = '' }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  )
}

export function IconArrowUpRight({ className = '' }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  )
}

export function IconArrowRight({ className = '' }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function IconDownload({ className = '' }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  )
}

export function IconSun({ className = '' }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

export function IconMoon({ className = '' }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

export function IconMenu({ className = '' }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function IconClose({ className = '' }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" {...stroke} aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )
}

/** Brand mark: an "R" whose leg leads to a connected node (gradient dot). */
export function LogoMark({ className = '' }) {
  return (
    <svg className={className} width="32" height="32" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--grad-a)" />
          <stop offset="0.55" stopColor="var(--grad-b)" />
          <stop offset="1" stopColor="var(--grad-c)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="var(--ink)" />
      <path
        d="M18 46V18h12.5a8 8 0 0 1 0 16H18m12.5 0L41 46"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="22" r="5" fill="url(#logo-grad)" />
    </svg>
  )
}
