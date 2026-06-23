import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Github, ExternalLink, Send, Copy, Check, Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { profile, about, skills, projects, timeline, socials, sections } from '../data/content'

const companies = timeline.filter((t) => t.type === 'work')
const education = timeline.filter((t) => t.type === 'education')
const a = (i) => sections[i].accent

function Meter({ name, level, accent }) {
  return (
    <div className="py-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-fg">{name}</span>
        <span className="font-mono text-xs text-faint">{level}%</span>
      </div>
      <div className="mt-1.5 h-px w-full bg-line">
        <div className="h-px" style={{ width: `${level}%`, background: accent }} />
      </div>
    </div>
  )
}

/* Per-chapter content. The card stays pointer-events-none so wheel/touch
   scrolls the 3D underneath; interactive bits opt back in. */
function Body({ index, scrollToPage, copied, copyEmail, sent, submit }) {
  const featured = projects.find((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)

  if (index === 0)
    return (
      <>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{profile.kicker}</p>
        <h1 className="mt-2 font-display text-4xl font-medium leading-[0.95] tracking-tightest text-fg sm:text-6xl">
          {profile.firstName} <span className="italic" style={{ color: a(0) }}>{profile.lastName}</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted text-pretty">{profile.tagline}</p>
        <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
          <button onClick={() => scrollToPage(3)} className="btn group" style={{ background: a(0) }}>
            See my work
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <button onClick={() => scrollToPage(6)} className="btn-outline">Get in touch</button>
        </div>
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-faint">↓ Scroll to begin the journey</p>
      </>
    )

  if (index === 1)
    return (
      <>
        <h2 className="font-display text-3xl font-medium leading-tight tracking-tightest text-fg sm:text-4xl">{about.heading}</h2>
        <div className="mt-4 space-y-3">
          {about.paragraphs.map((t, i) => (
            <p key={i} className="text-sm leading-relaxed text-muted">{t}</p>
          ))}
        </div>
        <ul className="mt-5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {about.highlights.map((h, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-fg">
              <span className="mt-1.5 h-1 w-3 shrink-0" style={{ background: a(1) }} />
              {h}
            </li>
          ))}
        </ul>
      </>
    )

  if (index === 2)
    return (
      <>
        <h2 className="font-display text-3xl font-medium tracking-tightest text-fg sm:text-4xl">
          The <span className="italic" style={{ color: a(2) }}>toolbox</span>.
        </h2>
        <div className="mt-5 space-y-5">
          {skills.map((cat) => (
            <div key={cat.category}>
              <p className="mb-1 font-mono text-xs uppercase tracking-[0.18em] text-faint">{cat.category}</p>
              {cat.items.slice(0, 4).map((sk) => (
                <Meter key={sk.name} name={sk.name} level={sk.level} accent={a(2)} />
              ))}
            </div>
          ))}
        </div>
      </>
    )

  if (index === 3)
    return (
      <>
        <h2 className="font-display text-3xl font-medium tracking-tightest text-fg sm:text-4xl">
          Things I've <span className="italic" style={{ color: a(3) }}>built</span>.
        </h2>
        {featured && (
          <div className="mt-5 border-b border-line pb-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-xl text-fg">{featured.title}</h3>
              <span className="font-mono text-xs text-faint">{featured.year}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{featured.description}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {featured.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          </div>
        )}
        <ul className="pointer-events-auto mt-4 space-y-3">
          {rest.map((pr) => (
            <li key={pr.title} className="flex items-baseline justify-between gap-3">
              <div>
                <span className="font-display text-base text-fg">{pr.title}</span>
                <span className="ml-2 font-mono text-xs text-faint">{pr.role}</span>
              </div>
              <div className="flex items-center gap-2">
                {pr.links.live && pr.links.live !== '#' && (
                  <a href={pr.links.live} target="_blank" rel="noopener noreferrer" aria-label={`${pr.title} live`} className="text-muted hover:text-fg"><ExternalLink className="h-4 w-4" /></a>
                )}
                {pr.links.github && pr.links.github !== '#' && (
                  <a href={pr.links.github} target="_blank" rel="noopener noreferrer" aria-label={`${pr.title} source`} className="text-muted hover:text-fg"><Github className="h-4 w-4" /></a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </>
    )

  if (index === 4)
    return (
      <>
        <h2 className="font-display text-3xl font-medium tracking-tightest text-fg sm:text-4xl">
          Where I've <span className="italic" style={{ color: a(4) }}>worked</span>.
        </h2>
        <ul className="mt-5 space-y-4">
          {companies.map((c, i) => (
            <li key={i} className="border-l-2 pl-4" style={{ borderColor: a(4) }}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-lg text-fg">{c.org}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-faint">{c.period}</span>
              </div>
              <p className="flex items-center gap-1.5 text-sm" style={{ color: a(4) }}>
                <Briefcase className="h-3.5 w-3.5" /> {c.role}
              </p>
              <p className="mt-1 text-sm text-muted">{c.description}</p>
            </li>
          ))}
        </ul>
      </>
    )

  if (index === 5)
    return (
      <>
        <h2 className="font-display text-3xl font-medium tracking-tightest text-fg sm:text-4xl">
          The <span className="italic" style={{ color: a(5) }}>path</span> so far.
        </h2>
        <ul className="mt-5 space-y-4 border-l border-line pl-5">
          {education.map((t, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[27px] top-0.5 grid h-5 w-5 place-items-center rounded-full border" style={{ borderColor: a(5), color: a(5) }}>
                <GraduationCap className="h-3 w-3" />
              </span>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">{t.period}</p>
              <p className="font-display text-base text-fg">{t.role}</p>
              <p className="text-sm" style={{ color: a(5) }}>{t.org}</p>
              <p className="mt-0.5 text-sm text-muted">{t.description}</p>
            </li>
          ))}
          <li className="relative">
            <span className="absolute -left-[27px] top-0.5 grid h-5 w-5 place-items-center rounded-full border" style={{ borderColor: a(5), color: a(5) }}>
              <MapPin className="h-3 w-3" />
            </span>
            <p className="font-display text-base text-fg">Always learning</p>
            <p className="mt-0.5 text-sm text-muted">Sharpening the craft one project at a time — the journey continues.</p>
          </li>
        </ul>
      </>
    )

  // contact
  return (
    <>
      <h2 className="font-display text-3xl font-medium tracking-tightest text-fg sm:text-4xl">
        Let's make something <span className="italic" style={{ color: a(6) }}>good</span>.
      </h2>
      <div className="pointer-events-auto mt-4 flex items-center gap-2">
        <a href={`mailto:${profile.email}`} className="link-underline font-display text-base text-fg sm:text-lg">{profile.email}</a>
        <button onClick={copyEmail} aria-label="Copy email" className="btn-icon h-8 w-8">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <form onSubmit={submit} className="pointer-events-auto mt-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input name="name" required placeholder="Name" aria-label="Your name" className="rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30" />
          <input name="email" type="email" required placeholder="Email" aria-label="Your email" className="rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30" />
        </div>
        <textarea name="message" required rows={3} placeholder="Message" aria-label="Your message" className="w-full resize-none rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30" />
        <button type="submit" className="btn w-full justify-center" style={{ background: a(6) }}>
          {sent ? 'Opening your mail app…' : 'Send message'}
          <Send className="h-4 w-4" />
        </button>
      </form>
      <ul className="pointer-events-auto mt-5 flex items-center gap-2">
        {socials.map(({ name, url, icon: Icon }) => (
          <li key={name}>
            <a href={url} target={url.startsWith('http') ? '_blank' : undefined} rel={url.startsWith('http') ? 'noopener noreferrer' : undefined} aria-label={name} className="btn-icon h-9 w-9"><Icon className="h-4 w-4" /></a>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function Overlay({ active, scrollToPage }) {
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const subject = encodeURIComponent(`Portfolio enquiry from ${f.get('name') || ''}`)
    const body = encodeURIComponent(`${f.get('message') || ''}\n\n— ${f.get('name') || ''} (${f.get('email') || ''})`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setSent(true)
    setTimeout(() => setSent(false), 2500)
  }

  const s = sections[active] || sections[0]
  const side = active % 2 === 0 ? 'left' : 'right'

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center px-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none w-full max-w-[30rem] max-h-[86svh] overflow-y-auto rounded-2xl border border-line bg-bg/90 p-5 shadow-soft sm:p-8 ${
              side === 'right' ? 'mx-auto sm:ml-auto sm:mr-0' : 'mx-auto sm:mr-auto sm:ml-0'
            }`}
            style={{ boxShadow: `0 18px 50px -24px ${s.accent}` }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-muted">
                <span className="inline-block h-px w-7" style={{ background: s.accent }} />
                Chapter {s.num}
              </span>
              <span className="font-mono text-sm" style={{ color: s.accent }}>{s.num} / 0{sections.length}</span>
            </div>
            {s.story && <p className="mb-4 font-display text-[15px] italic leading-snug text-muted">{s.story}</p>}
            <Body index={active} scrollToPage={scrollToPage} copied={copied} copyEmail={copyEmail} sent={sent} submit={submit} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>,
    document.body,
  )
}
