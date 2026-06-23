import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { profile, navLinks, socials } from '../data/content'
import { useActiveSection } from '../lib/hooks'
import { ThemeToggle } from '../theme'

/*
 * Navbar — editorial, slim, fixed to the top.
 *  - Transparent at the top; past ~40px a solid-ish paper bg fades in with a
 *    bottom hairline, and the bar shortens slightly. Tracked via useScroll.
 *  - Desktop: mono uppercase links with their index number; active link gets
 *    text-accent + a shared-layout underline marker (layoutId).
 *  - Mobile: a full editorial menu (AnimatePresence) with big serif links.
 */

// Section ids derived once from the nav links (strip the leading '#')
const sectionIds = navLinks.map((l) => l.href.replace('#', ''))

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(sectionIds)

  // Watch global scroll position; solidify the bar once past ~40px.
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 40)
  })

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Close the mobile menu on Escape, or when resizing up to desktop.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <motion.nav
        aria-label="Primary"
        initial={false}
        animate={{
          backgroundColor: scrolled ? 'rgb(var(--bg) / 0.9)' : 'rgb(var(--bg) / 0)',
          borderColor: scrolled ? 'rgb(var(--line) / 1)' : 'rgb(var(--line) / 0)',
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 border-b"
      >
        <div
          className={`container-page flex items-center justify-between transition-[height] duration-500 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* ---------------- Wordmark ---------------- */}
          <a
            href="#home"
            onClick={() => setOpen(false)}
            className="group flex items-baseline gap-2.5 rounded outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
            aria-label={`${profile.name} — back to top`}
          >
            <span className="font-display text-lg font-medium tracking-tightest text-fg transition-colors group-hover:text-accent">
              {profile.firstName} <span className="italic">{profile.lastName}</span>
            </span>
            <span className="hidden font-mono text-[11px] text-faint sm:inline" aria-hidden="true">
              ©
            </span>
          </a>

          {/* ---------------- Desktop links ---------------- */}
          <ul className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => {
              const id = link.href.replace('#', '')
              const isActive = active === id
              return (
                <li key={link.href} className="relative">
                  <a
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group relative inline-flex items-baseline gap-1.5 py-1 font-mono text-xs uppercase tracking-[0.18em] outline-none transition-colors focus-visible:text-accent ${
                      isActive ? 'text-accent' : 'text-muted hover:text-fg'
                    }`}
                  >
                    <span
                      className={`text-[9px] transition-colors ${
                        isActive ? 'text-accent' : 'text-faint'
                      }`}
                      aria-hidden="true"
                    >
                      {link.num}
                    </span>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-marker"
                        className="absolute -bottom-1 left-0 h-px w-full bg-accent"
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* ---------------- Right cluster ---------------- */}
          <div className="flex items-center gap-3">
            <ThemeToggle className="h-10 w-10" />

            <a
              href="#contact"
              className="btn group hidden !px-5 !py-2.5 text-[13px] sm:inline-flex"
            >
              Let&apos;s talk
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            {/* Mobile hamburger toggle */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="btn-icon h-10 w-10 outline-none focus-visible:border-accent focus-visible:text-accent md:hidden"
            >
              {open ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* ---------------- Mobile menu ---------------- */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-bg md:hidden"
          >
            <div className="grain pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden="true" />

            <div className="container-page relative flex h-full flex-col pb-10 pt-24">
              <span className="eyebrow">Menu</span>
              <div className="rule mt-4" />

              {/* Big editorial links */}
              <ul className="mt-8 flex flex-1 flex-col justify-center gap-1">
                {navLinks.map((link, i) => {
                  const id = link.href.replace('#', '')
                  const isActive = active === id
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.06 + i * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <a
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className="group flex items-baseline gap-4 py-2 outline-none"
                      >
                        <span className="font-mono text-xs text-faint" aria-hidden="true">
                          {link.num}
                        </span>
                        <span
                          className={`font-display text-4xl font-medium tracking-tightest transition-colors sm:text-5xl ${
                            isActive
                              ? 'italic text-accent'
                              : 'text-fg group-hover:text-accent group-focus-visible:text-accent'
                          }`}
                        >
                          {link.label}
                        </span>
                      </a>
                    </motion.li>
                  )
                })}
              </ul>

              {/* Footer: socials + theme toggle */}
              <div className="rule" />
              <div className="mt-6 flex items-center justify-between">
                <ul className="flex items-center gap-2">
                  {socials.map(({ name, url, icon: Icon }) => (
                    <li key={name}>
                      <a
                        href={url}
                        target={url.startsWith('http') ? '_blank' : undefined}
                        rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                        aria-label={name}
                        className="btn-icon h-10 w-10"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
                <ThemeToggle className="h-10 w-10" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
