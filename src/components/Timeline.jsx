import { motion } from 'framer-motion'
import { Briefcase, GraduationCap } from 'lucide-react'
import { timeline } from '../data/content'
import Reveal from './Reveal'

/* ------------------------------------------------------------------
 *  Timeline / Journey — section 05
 *  Editorial, single-column timeline: a vertical hairline on the left
 *  with entries hanging off it (newest-first). Each entry carries a
 *  small accent marker on the line and aligned mono / serif metadata.
 *  No alternating columns, no cards — whitespace and rules do the work.
 * ------------------------------------------------------------------ */

// Maps a timeline entry `type` to its lucide icon.
const ICONS = {
  work: Briefcase,
  education: GraduationCap,
}

function TimelineEntry({ item, index }) {
  const Icon = ICONS[item.type] ?? Briefcase

  return (
    <motion.li
      initial={{ opacity: 0, x: -16, y: 12 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="relative pb-12 pl-8 last:pb-0 sm:pl-10"
    >
      {/* ---- Marker on the line: refined accent ring + icon ---- */}
      <span
        className="absolute -left-[9px] top-1 flex h-[18px] w-[18px] items-center justify-center
                   rounded-full border border-accent bg-bg text-accent
                   ring-4 ring-bg"
        aria-hidden="true"
      >
        <Icon className="h-[10px] w-[10px]" strokeWidth={2} />
      </span>

      {/* ---- Period — mono, faint, uppercase ---- */}
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-faint">
        {item.period}
        <span className="ml-2.5 inline-block align-middle font-sans text-[10px] capitalize tracking-normal text-faint/80">
          {item.type === 'education' ? 'Education' : 'Work'}
        </span>
      </p>

      {/* ---- Role (serif) + org (accent) ---- */}
      <h3 className="mt-2 font-display text-2xl font-medium leading-tight tracking-tightest text-fg sm:text-[1.7rem]">
        {item.role}
      </h3>
      <p className="mt-1 font-display text-base italic text-accent">{item.org}</p>

      {/* ---- Description ---- */}
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted text-pretty sm:text-base">
        {item.description}
      </p>
    </motion.li>
  )
}

export default function Timeline() {
  return (
    <section id="journey" aria-labelledby="journey-heading" className="section">
      {/* ---- Header row: eyebrow (left) + index number (right) ---- */}
      <Reveal>
        <div className="flex items-end justify-between gap-6">
          <span className="eyebrow">Journey / Experience</span>
          <span className="index-num">05</span>
        </div>
        <div className="rule mt-4" />
        <h2
          id="journey-heading"
          className="mt-8 max-w-2xl font-display text-4xl font-medium leading-[0.98] tracking-tightest text-fg text-balance sm:text-5xl md:text-6xl"
        >
          The path that <span className="italic text-accent">shaped</span> the
          work.
        </h2>
      </Reveal>

      {/* ---- Timeline: single vertical hairline, entries hanging off it ---- */}
      <Reveal delay={0.1} y={20}>
        <ol className="mt-14 border-l border-line pl-px sm:mt-16">
          {timeline.map((item, index) => (
            <TimelineEntry
              key={`${item.role}-${item.period}`}
              item={item}
              index={index}
            />
          ))}
        </ol>
      </Reveal>
    </section>
  )
}
