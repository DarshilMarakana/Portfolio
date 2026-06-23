import { motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { profile, socials, navLinks } from '../data/content'

/*
 * Footer — STUDIO editorial.
 * Opens with a hairline rule, an oversized low-contrast serif watermark,
 * then a calm wordmark + tagline row beside quiet mono nav links, a row of
 * icon socials with a "Back to top" control, and a small mono colophon.
 * All color comes from theme tokens, so it flips with light/dark.
 */
export default function Footer() {
  const year = new Date().getFullYear()

  // Smooth scroll to top; falls back gracefully if #home is missing.
  const handleBackToTop = (e) => {
    e.preventDefault()
    const home = document.getElementById('home')
    if (home) {
      home.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <footer className="relative overflow-hidden">
      {/* Opening hairline */}
      <div className="rule" aria-hidden="true" />

      <div className="container-page pb-12 pt-20 md:pt-28">
        {/* ---- Oversized low-contrast watermark flourish ---- */}
        <motion.p
          aria-hidden="true"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none select-none font-display font-medium leading-[0.82] tracking-tightest text-line/70"
        >
          <span className="block text-[18vw] sm:text-[15vw] lg:text-[12.5rem]">
            Let&rsquo;s
          </span>
          <span className="block text-[18vw] italic sm:text-[15vw] lg:text-[12.5rem]">
            talk.
          </span>
        </motion.p>

        {/* ---- Wordmark + tagline | nav links ---- */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 flex flex-col gap-12 md:flex-row md:items-start md:justify-between"
        >
          {/* Wordmark + one-line mono tagline */}
          <div className="max-w-sm">
            <a
              href="#home"
              onClick={handleBackToTop}
              className="font-display text-2xl font-medium tracking-tightest text-fg transition-colors duration-300 hover:text-accent"
            >
              {profile.name}
            </a>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-faint">
              {profile.kicker} — {profile.availability}
            </p>
          </div>

          {/* Quiet mono nav links */}
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="link-underline font-mono text-xs uppercase tracking-[0.18em] text-muted focus:outline-none focus-visible:text-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </motion.div>

        {/* ---- Socials + back to top ---- */}
        <div className="mt-16 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap items-center gap-3">
            {socials.map(({ name, url, icon: Icon }) => (
              <li key={name}>
                <a
                  href={url}
                  target={url.startsWith('http') ? '_blank' : undefined}
                  rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={name}
                  className="btn-icon focus:outline-none focus-visible:border-accent focus-visible:text-accent"
                >
                  <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#home"
            onClick={handleBackToTop}
            className="btn-outline group self-start sm:self-auto focus:outline-none focus-visible:border-accent focus-visible:text-accent"
          >
            Back to top
            <ArrowUp
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Closing hairline */}
        <div className="rule mt-14" aria-hidden="true" />

        {/* ---- Colophon ---- */}
        <div className="mt-6 flex flex-col gap-2 font-mono text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {profile.name}
          </p>
          <p>Designed &amp; built with React, Three.js &amp; Tailwind</p>
        </div>
      </div>
    </footer>
  )
}
