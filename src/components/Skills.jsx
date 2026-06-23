import { motion } from 'framer-motion'
import { skills } from '../data/content'
import Reveal from './Reveal'

/* Flatten every skill into one mono marquee strip below the grid. */
const marqueeItems = skills.flatMap((g) => g.items.map((i) => i.name))

const ease = [0.22, 1, 0.36, 1]

/* A single skill row: name + percentage, with a thin matte meter that
   fills 0 -> level% the first time it scrolls into view. */
function SkillRow({ name, level, delay }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease }}
      className="py-3"
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm text-fg">{name}</span>
        <span className="font-mono text-xs tabular-nums text-faint">{level}%</span>
      </div>
      {/* Meter: faint track + terracotta fill */}
      <div
        className="mt-2.5 h-px w-full overflow-hidden bg-line"
        role="meter"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${name} proficiency`}
      >
        <motion.div
          className="h-full bg-accent"
          initial={{ width: 0 }}
          whileInView={{ width: `${level}%` }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.1, delay: delay + 0.1, ease }}
        />
      </div>
    </motion.li>
  )
}

export default function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      {/* ---- Editorial header row ---- */}
      <Reveal>
        <div className="flex items-center justify-between">
          <span className="eyebrow">Skills / Toolbox</span>
          <span className="index-num">03</span>
        </div>
        <div className="rule mt-5" />
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mt-10 max-w-3xl">
          <h2
            id="skills-heading"
            className="h-display text-4xl sm:text-5xl lg:text-6xl"
          >
            The tools I reach for,{' '}
            <span className="italic text-accent">honed by practice.</span>
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted text-pretty">
            A working toolkit across the stack — chosen to fit the problem, not
            the trend. The meters are a rough read on day-to-day fluency.
          </p>
        </div>
      </Reveal>

      {/* ---- Skills grid: columns divided by hairline rules ---- */}
      <div className="mt-16 grid grid-cols-1 gap-y-12 md:grid-cols-3 md:gap-y-0">
        {skills.map((group, gi) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: gi * 0.12, ease }}
            className={[
              'md:px-8 md:first:pl-0 md:last:pr-0',
              // hairline divider on the left edge of columns 2+
              gi > 0 ? 'md:border-l md:border-line' : '',
              // top hairline between stacked columns on mobile
              gi > 0 ? 'border-t border-line pt-12 md:border-t-0 md:pt-0' : '',
            ].join(' ')}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
                {group.category}
              </h3>
              <span className="font-mono text-xs tabular-nums text-faint">
                {String(gi + 1).padStart(2, '0')}
              </span>
            </div>

            <ul className="mt-5 divide-y divide-line/70">
              {group.items.map((item, ii) => (
                <SkillRow
                  key={item.name}
                  name={item.name}
                  level={item.level}
                  delay={gi * 0.12 + ii * 0.06}
                />
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* ---- Slim mono marquee strip ---- */}
      <Reveal delay={0.1}>
        <div className="mt-16 border-y border-line py-4">
          <div className="mask-x overflow-hidden">
            <div className="flex w-max animate-marquee whitespace-nowrap will-change-transform">
              {[0, 1].map((dup) => (
                <ul
                  key={dup}
                  className="flex shrink-0 items-center"
                  aria-hidden={dup === 1 ? 'true' : undefined}
                >
                  {marqueeItems.map((name) => (
                    <li
                      key={`${dup}-${name}`}
                      className="flex items-center font-mono text-xs uppercase tracking-[0.18em] text-faint"
                    >
                      <span className="px-6">{name}</span>
                      <span aria-hidden="true" className="text-accent">
                        /
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
