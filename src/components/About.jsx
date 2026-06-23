import { motion } from 'framer-motion'
import { about, profile, stats } from '../data/content'
import { useCountUp } from '../lib/hooks'
import Reveal from './Reveal'

/* ------------------------------------------------------------------
 *  About — editorial / gallery treatment
 *  Header row (eyebrow + index), a hairline rule, a serif heading with
 *  one accented word; then a two-column layout: a framed, matte
 *  monogram "portrait plate" on the left and narrative + highlights on
 *  the right. A full-width figure strip of count-up stats sits beneath,
 *  divided by vertical hairlines — no boxy cards.
 * ------------------------------------------------------------------ */

/* Accent the final word of the heading (italic terracotta), keeping it
   data-driven by splitting on the last space. */
function AccentHeading({ text }) {
  const parts = text.trim().split(' ')
  const last = parts.pop()
  const lead = parts.join(' ')
  return (
    <h2
      id="about-heading"
      className="mt-7 max-w-3xl font-display text-4xl font-medium leading-[1.04] tracking-tightest text-fg text-balance sm:text-5xl lg:text-[3.4rem]"
    >
      {lead ? `${lead} ` : ''}
      <span className="italic text-accent">{last}</span>
    </h2>
  )
}

/* One stat figure. Isolated so each gets its own useCountUp ref +
   IntersectionObserver (hooks can't run inside a map callback). */
function Stat({ stat, index }) {
  const [value, ref] = useCountUp(stat.value)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="px-5 py-6 first:pl-0 sm:px-7"
    >
      <div
        ref={ref}
        className="flex items-baseline font-display text-4xl font-medium leading-none tracking-tightest text-fg sm:text-5xl"
      >
        <span className="tabular-nums">{value}</span>
        <span className="text-accent">{stat.suffix}</span>
      </div>
      <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
        {stat.label}
      </div>
    </motion.div>
  )
}

export default function About() {
  const hasAvatar = Boolean(profile.avatar)
  const monogram = (profile.firstName || profile.name || 'D').charAt(0).toUpperCase()

  return (
    <section id="about" aria-labelledby="about-heading" className="section">
      {/* ---- Header row: label + index, hairline, heading ---- */}
      <Reveal>
        <div className="flex items-center justify-between">
          <span className="eyebrow">About</span>
          <span className="index-num">02</span>
        </div>
        <div className="mt-5 rule" />
        <AccentHeading text={about.heading} />
      </Reveal>

      {/* ---- Two-column editorial layout ---- */}
      <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-16">
        {/* LEFT (narrower): framed monogram plate */}
        <Reveal className="lg:col-span-5" y={36}>
          <figure className="relative mx-auto max-w-sm lg:mx-0">
            {/* small floating accent square for depth */}
            <span
              aria-hidden="true"
              className="absolute -right-3 -top-3 h-16 w-16 rounded-lg bg-accent/10 ring-1 ring-accent/30 animate-float"
            />

            <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface">
              {/* matte grain wash, like a gallery plate */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grain opacity-[0.05]"
              />

              {hasAvatar ? (
                <img
                  src={profile.avatar}
                  alt={`Portrait of ${profile.name}`}
                  className="relative h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="relative flex h-full w-full items-center justify-center">
                  <span
                    className="select-none font-display text-[11rem] font-medium leading-none tracking-tightest text-fg sm:text-[13rem]"
                    aria-label={profile.name}
                  >
                    {monogram}
                  </span>
                </div>
              )}

              {/* corner index tick, like a catalogue plate number */}
              <span className="absolute bottom-4 right-4 font-mono text-[11px] tracking-[0.2em] text-faint">
                pl. 02
              </span>
            </div>

            <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              {profile.name} — Developer
            </figcaption>
          </figure>
        </Reveal>

        {/* RIGHT: narrative + highlights */}
        <div className="lg:col-span-7">
          <div className="space-y-5">
            {about.paragraphs.map((para, i) => (
              <Reveal key={i} delay={0.08 + i * 0.08}>
                <p className="max-w-prose text-base leading-relaxed text-muted text-pretty sm:text-[1.0625rem]">
                  {para}
                </p>
              </Reveal>
            ))}
          </div>

          {/* Highlights — clean hairline rows with a mono index + accent marker */}
          <Reveal delay={0.18}>
            <div className="mt-10 rule" />
            <ul className="mt-2">
              {about.highlights.map((item, i) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-baseline gap-4 border-b border-line py-3.5 last:border-b-0"
                >
                  <span className="font-mono text-xs text-accent" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-fg sm:text-base">{item}</span>
                </motion.li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      {/* ---- Stats strip: figure row divided by vertical hairlines ---- */}
      <Reveal delay={0.1}>
        <div className="mt-20 rule md:mt-24" />
        <dl className="grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {stats.map((stat, i) => (
            <Stat key={stat.label} stat={stat} index={i} />
          ))}
        </dl>
        <div className="rule" />
      </Reveal>
    </section>
  )
}
