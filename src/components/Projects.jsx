import { motion } from 'framer-motion'
import { ArrowUpRight, Github } from 'lucide-react'
import { projects } from '../data/content'

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

// A url that points nowhere — used to hide dead links.
const isDeadLink = (url) => !url || url === '#'

// Shared easing — matches Hero / Reveal for a unified feel.
const EASE = [0.22, 1, 0.36, 1]

/* ------------------------------------------------------------------ */
/*  Media placeholder — bordered paper panel with a faint accent wash, */
/*  an oversized faint serif initial, and a grain overlay.            */
/* ------------------------------------------------------------------ */
function MediaPanel({ title }) {
  const initial = title?.trim()?.charAt(0)?.toUpperCase() || '•'

  return (
    <div className="group/media relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-500 hover:border-fg/20">
      {/* faint terracotta wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'rgb(var(--accent) / 0.08)' }}
      />

      {/* paper grain */}
      <div
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply"
      />

      {/* oversized faint serif initial, drifts gently on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-2 select-none font-display font-medium leading-none text-fg/[0.06] transition-all duration-700 ease-out group-hover/media:-translate-y-2 group-hover/media:text-accent/[0.14] sm:text-[14rem] text-[9rem]"
      >
        {initial}
      </span>

      {/* gallery placard caption */}
      <span className="absolute left-5 top-5 font-mono text-[10px] uppercase tracking-[0.25em] text-faint">
        Case study
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Live + GitHub links                                               */
/* ------------------------------------------------------------------ */
function ProjectLinks({ links = {}, title, className = '' }) {
  const showLive = !isDeadLink(links.live)
  const showGithub = !isDeadLink(links.github)

  if (!showLive && !showGithub) return null

  return (
    <div className={`flex items-center gap-5 ${className}`}>
      {showLive && (
        <a
          href={links.live}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open the live site for ${title} in a new tab`}
          className="link-underline group/live inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em]"
        >
          Live
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
        </a>
      )}

      {showGithub && (
        <a
          href={links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View the source code for ${title} on GitHub`}
          className="btn-icon h-9 w-9"
        >
          <Github className="h-[15px] w-[15px]" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Tag chips                                                          */
/* ------------------------------------------------------------------ */
function Tags({ tags = [] }) {
  if (!tags.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="tag">
          {tag}
        </li>
      ))}
    </ul>
  )
}

/* ------------------------------------------------------------------ */
/*  Featured lead — the editorial centerpiece                         */
/* ------------------------------------------------------------------ */
function FeaturedProject({ project }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease: EASE }}
      className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-14"
    >
      {/* Text column */}
      <div className="order-2 lg:order-1">
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
            Featured
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-faint">
            {project.year} · {project.role}
          </span>
        </div>

        <h3 className="mt-5 font-display text-4xl font-medium leading-[1.0] tracking-tightest text-fg sm:text-5xl text-balance">
          {project.title}
        </h3>

        <p className="mt-5 max-w-md text-base leading-relaxed text-muted text-pretty">
          {project.description}
        </p>

        <div className="mt-7">
          <Tags tags={project.tags} />
        </div>

        <ProjectLinks
          links={project.links}
          title={project.title}
          className="mt-8"
        />
      </div>

      {/* Media column */}
      <div className="order-1 lg:order-2">
        <MediaPanel title={project.title} />
      </div>
    </motion.article>
  )
}

/* ------------------------------------------------------------------ */
/*  Index list row — full-width, hairline-separated catalogue entry   */
/* ------------------------------------------------------------------ */
function ProjectRow({ project, num, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: EASE }}
      className="group relative grid grid-cols-1 gap-x-8 gap-y-5 py-8 md:grid-cols-[auto_1fr_auto] md:items-baseline"
    >
      {/* index number */}
      <span className="index-num pt-1 md:text-base">{num}</span>

      {/* main body */}
      <div>
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-2xl font-medium tracking-tight text-fg transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-accent sm:text-3xl">
            {project.title}
          </h3>
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 shrink-0 -translate-x-1 text-accent opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </div>

        <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">
          {project.year} · {project.role}
        </p>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted text-pretty">
          {project.description}
        </p>

        <div className="mt-5">
          <Tags tags={project.tags} />
        </div>
      </div>

      {/* links */}
      <ProjectLinks
        links={project.links}
        title={project.title}
        className="md:justify-end md:pt-1"
      />
    </motion.article>
  )
}

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */
export default function Projects() {
  const featured = projects.find((p) => p.featured)
  const rest = projects.filter((p) => p !== featured)

  return (
    <section id="work" aria-labelledby="work-heading" className="section">
      {/* Header row: eyebrow + index number, a rule, then the heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div className="flex items-center justify-between">
          <span className="eyebrow">Selected work</span>
          <span className="index-num">04</span>
        </div>

        <div className="rule mt-5" />

        <div className="mt-8 max-w-2xl">
          <h2
            id="work-heading"
            className="h-display text-4xl sm:text-5xl text-balance"
          >
            A curated <span className="italic text-accent">catalogue</span> of
            work.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted text-pretty">
            Selected products and experiments — each one a study in craft,
            performance, and the small details that make an interface feel
            considered.
          </p>
        </div>
      </motion.div>

      {/* Featured lead */}
      {featured && (
        <div className="mt-16 md:mt-20">
          <FeaturedProject project={featured} />
        </div>
      )}

      {/* Index list of remaining projects */}
      {rest.length > 0 && (
        <div className="mt-16 md:mt-24">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex items-center justify-between"
          >
            <span className="eyebrow">More work</span>
            <span className="index-num">
              {String(rest.length).padStart(2, '0')} projects
            </span>
          </motion.div>

          <div className="mt-2 rule" />

          {/* Rows separated by hairline rules */}
          <div>
            {rest.map((project, i) => (
              <div key={project.title}>
                <ProjectRow
                  project={project}
                  num={String(i + 1).padStart(2, '0')}
                  index={i}
                />
                <div className="rule" />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
