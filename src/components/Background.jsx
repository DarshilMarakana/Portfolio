/*
 * Editorial backdrop: warm paper, a fine grain, two very soft accent
 * washes, and a faint baseline grid. Entirely theme-aware (uses the
 * CSS variables) and deliberately quiet — the 3D piece is the star.
 */
export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base paper */}
      <div className="absolute inset-0 bg-bg" />

      {/* Soft accent washes — barely there */}
      <div
        className="absolute -left-[10%] top-[-8%] h-[38rem] w-[38rem] rounded-full blur-[120px]"
        style={{ background: 'rgb(var(--accent) / 0.10)' }}
      />
      <div
        className="absolute -right-[12%] bottom-[-10%] h-[34rem] w-[34rem] rounded-full blur-[120px]"
        style={{ background: 'rgb(var(--accent-2) / 0.08)' }}
      />

      {/* Faint ruled grid */}
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--line) / 0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.5) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          maskImage: 'radial-gradient(ellipse 90% 70% at 50% 30%, black, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 30%, black, transparent 80%)',
        }}
      />

      {/* Paper grain */}
      <div className="grain absolute inset-0 opacity-[0.04] mix-blend-overlay" />
    </div>
  )
}
