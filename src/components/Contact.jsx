import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Copy, Check } from 'lucide-react'
import { profile, socials } from '../data/content'

/* ------------------------------------------------------------------
 *  Contact — section 06
 *  Editorial invitation: a large serif headline, the email as a big
 *  clickable display link with a copy control, availability + socials
 *  on the left; a matte, rule-framed mailto form on the right.
 *  No backend — submitting composes a mailto: to profile.email.
 * ------------------------------------------------------------------ */

// Shared whileInView reveal — subtle, once, small y-offset.
const reveal = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.05 + i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
}

const inputClasses =
  'w-full rounded-xl border border-line bg-surface px-4 py-3 text-fg placeholder:text-faint ' +
  'transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable — fail quietly, the mailto link still works.
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`New message from ${form.name || 'your site'}`)
    const body = encodeURIComponent(
      `${form.message}\n\n— ${form.name}\n${form.email}`,
    )
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setSent(true)
    setTimeout(() => setSent(false), 5000)
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-heading">
      {/* ---- Header row: eyebrow + index, rule, headline ---- */}
      <motion.div
        custom={0}
        variants={reveal}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="flex items-center justify-between"
      >
        <span className="eyebrow">Contact</span>
        <span className="index-num">06</span>
      </motion.div>
      <div className="rule mt-5" />

      <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-2">
        {/* ================= LEFT: invitation ================= */}
        <div>
          <motion.h2
            id="contact-heading"
            custom={1}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="h-display max-w-md text-balance text-4xl sm:text-5xl"
          >
            Let&rsquo;s make something{' '}
            <span className="italic text-accent">worth keeping.</span>
          </motion.h2>

          <motion.p
            custom={2}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-6 max-w-sm text-base leading-relaxed text-muted text-pretty"
          >
            Have a project in mind, a role to fill, or just want to compare notes
            on craft? My inbox is always open.
          </motion.p>

          {/* ---- Email: large display mailto + copy ---- */}
          <motion.div
            custom={3}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-12"
          >
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-faint">
              Email
            </span>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
              <a
                href={`mailto:${profile.email}`}
                className="font-display text-2xl font-medium tracking-tightest text-fg transition-colors duration-300 hover:text-accent sm:text-3xl"
              >
                {profile.email}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
                className="btn-icon h-9 w-9 shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-accent" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
              {copied && (
                <span
                  aria-live="polite"
                  className="font-mono text-xs uppercase tracking-[0.18em] text-accent"
                >
                  Copied!
                </span>
              )}
            </div>
          </motion.div>

          {/* ---- Availability ---- */}
          <motion.div
            custom={4}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-10 flex items-center gap-3"
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
              {profile.availability} &middot; {profile.location}
            </span>
          </motion.div>

          {/* ---- Socials ---- */}
          <motion.ul
            custom={5}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            {socials.map(({ name, url, icon: Icon }) => {
              const external = url.startsWith('http')
              return (
                <li key={name}>
                  <a
                    href={url}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    aria-label={name}
                    className="btn-icon"
                  >
                    <Icon className="h-[17px] w-[17px]" />
                  </a>
                </li>
              )
            })}
          </motion.ul>
        </div>

        {/* ================= RIGHT: form ================= */}
        <motion.div
          custom={2}
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          <form onSubmit={handleSubmit} className="card p-7 sm:p-8">
            <div className="flex flex-col gap-6">
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-muted"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className={inputClasses}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-muted"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClasses}
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-xs uppercase tracking-[0.18em] text-muted"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project…"
                  className={`${inputClasses} resize-none`}
                />
              </div>

              {/* Submit */}
              <button type="submit" className="btn group mt-1 w-full">
                Send message
                <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              {/* Success message */}
              {sent && (
                <p
                  aria-live="polite"
                  className="text-center font-mono text-xs uppercase tracking-[0.18em] text-accent"
                >
                  Thanks — your message is ready to send.
                </p>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  )
}
