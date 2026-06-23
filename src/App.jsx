import { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ScrollControls, useScroll, Preload } from '@react-three/drei'
import {
  EffectComposer,
  Bloom,
  Vignette,
  DepthOfField,
  HueSaturation,
  BrightnessContrast,
} from '@react-three/postprocessing'
import { ThemeProvider, ThemeToggle, useTheme } from './theme'
import Experience from './components/Experience'
import Overlay from './components/Overlay'
import { profile, navLinks, sections } from './data/content'

const PAGES = sections.length

/* lifts drei's scroll container element up to React so the top-bar
   nav and CTA buttons can drive the scroll position */
function ScrollBridge({ onEl }) {
  const data = useScroll()
  useEffect(() => {
    onEl(data.el)
  }, [data, onEl])
  return null
}

function Progress({ value }) {
  return (
    <div className="fixed inset-x-0 top-0 z-[100] h-0.5 bg-line">
      <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${value})` }} />
    </div>
  )
}

function TopBar({ active, scrollToPage }) {
  return (
    <header className="fixed inset-x-0 top-0 z-[100] pointer-events-none">
      <div className="container-page flex items-center justify-between py-4">
        <button
          onClick={() => scrollToPage(0)}
          className="pointer-events-auto flex items-center gap-2.5 font-display text-base text-fg"
        >
          <span className="grid h-7 w-7 place-items-center rounded-md bg-accent font-display text-sm italic text-bg">
            {profile.firstName?.[0] ?? 'P'}
          </span>
          <span className="hidden sm:inline">{profile.name}</span>
        </button>

        <nav className="pointer-events-auto hidden items-center gap-1 md:flex">
          {navLinks.map((l, i) => (
            <button
              key={l.label}
              onClick={() => scrollToPage(i)}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ${
                active === i ? 'text-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="pointer-events-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function useHasWebGL() {
  const [ok, setOk] = useState(true)
  useEffect(() => {
    try {
      const c = document.createElement('canvas')
      setOk(!!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))))
    } catch {
      setOk(false)
    }
  }, [])
  return ok
}

/* Plain, accessible fallback if WebGL isn't available */
function Fallback() {
  return (
    <main className="container-page py-24">
      <p className="eyebrow">{profile.kicker}</p>
      <h1 className="mt-4 font-display text-6xl font-medium tracking-tightest text-fg">
        {profile.firstName} <span className="italic text-accent">{profile.lastName}</span>
      </h1>
      <p className="mt-5 max-w-xl text-muted">{profile.tagline}</p>
      <p className="mt-8 font-mono text-xs uppercase tracking-widest text-faint">
        (Enable WebGL to view the interactive 3D walkthrough.)
      </p>
    </main>
  )
}

function Inner() {
  const { theme } = useTheme()
  const hasWebGL = useHasWebGL()
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const [scrollEl, setScrollEl] = useState(null)
  const [active, setActive] = useState(0)
  const [prog, setProg] = useState(0)

  useEffect(() => {
    if (!scrollEl) return
    const onScroll = () => {
      const max = scrollEl.scrollHeight - scrollEl.clientHeight
      const off = max > 0 ? scrollEl.scrollTop / max : 0
      setProg(off)
      setActive(Math.round(off * (PAGES - 1)))
    }
    scrollEl.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    // optional deep-link / debug jump: ?p=3 starts at stage 4 (deferred so it
    // runs after drei finishes wiring up its own scroll handling)
    const pj = new URLSearchParams(window.location.search).get('p')
    let timer
    if (pj != null) {
      const i = Math.max(0, Math.min(PAGES - 1, parseInt(pj, 10) || 0))
      timer = setTimeout(() => {
        const max = scrollEl.scrollHeight - scrollEl.clientHeight
        scrollEl.scrollTop = (i / (PAGES - 1)) * max
      }, 700)
    }
    return () => {
      clearTimeout(timer)
      scrollEl.removeEventListener('scroll', onScroll)
    }
  }, [scrollEl])

  const scrollToPage = (i) => {
    if (!scrollEl) return
    const max = scrollEl.scrollHeight - scrollEl.clientHeight
    scrollEl.scrollTo({ top: (i / (PAGES - 1)) * max, behavior: 'smooth' })
  }

  if (!hasWebGL) return <Fallback />

  return (
    <>
      <Progress value={prog} />
      <TopBar active={active} scrollToPage={scrollToPage} />

      {/* one-time hint */}
      <div
        className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.22em] text-faint transition-opacity duration-500 ${
          active === 0 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        ↓ Scroll to walk through the rooms
      </div>

      <div className="fixed inset-0">
        <Canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [3, 5, 14], fov: isMobile ? 60 : 42 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        >
          <ScrollControls pages={PAGES} damping={0.28}>
            <ScrollBridge onEl={setScrollEl} />
            <Experience theme={theme} />
            <Preload all />
          </ScrollControls>
          <EffectComposer multisampling={4}>
            <DepthOfField worldFocusDistance={11} worldFocusRange={16} bokehScale={4} height={480} />
            <Bloom intensity={0.85} luminanceThreshold={0.7} luminanceSmoothing={0.25} mipmapBlur />
            <HueSaturation saturation={0.06} />
            <BrightnessContrast brightness={0.0} contrast={0.08} />
            <Vignette eskil={false} offset={0.5} darkness={0.32} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Text panels live in normal DOM (outside the canvas) so layout is
          reliably responsive; the scroll position drives which one shows. */}
      <Overlay active={active} scrollToPage={scrollToPage} />
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <Inner />
    </ThemeProvider>
  )
}
