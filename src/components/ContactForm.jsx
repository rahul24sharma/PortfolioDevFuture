import { useState } from 'react'
import { portfolioData as D } from '../data/portfolioData'
import { IconArrowRight } from './Icons'

/** status: idle | sending | sent | error */
export function ContactForm() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus('sending')
    setError('')
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(json.error || 'Couldn’t send right now.')
      form.reset()
      setStatus('sent')
    } catch (err) {
      setError(err.message || 'Couldn’t send right now.')
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="contact-form contact-form--sent" role="status">
        <p className="contact-form__done-title">Thanks — message sent.</p>
        <p className="contact-form__done-body">I’ll reply to the email you gave, usually within a couple of days.</p>
        <button type="button" className="btn btn--ghost" onClick={() => setStatus('idle')}>
          Send another
        </button>
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate={false}>
      <div className="contact-form__row">
        <label className="field">
          <span className="field__label">Name</span>
          <input type="text" name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label className="field">
          <span className="field__label">Email</span>
          <input type="email" name="email" autoComplete="email" required maxLength={200} />
        </label>
      </div>
      <label className="field">
        <span className="field__label">Message</span>
        <textarea name="message" rows={5} required maxLength={5000} placeholder="Role, project, timeline — whatever helps." />
      </label>
      {/* Honeypot: hidden from people, filled by bots */}
      <label className="contact-form__hp" aria-hidden>
        Company
        <input type="text" name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="contact-form__footer">
        <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
          <IconArrowRight />
        </button>
        <p className="contact-form__status" role="status" aria-live="polite">
          {status === 'error' ? (
            <>
              {error} You can also reach me on{' '}
              <a href={D.links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              .
            </>
          ) : null}
        </p>
      </div>
    </form>
  )
}
