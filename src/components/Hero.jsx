import { Suspense, useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Float, Html, PerspectiveCamera } from '@react-three/drei'
import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowDownRight, Compass } from 'lucide-react'
import { profile, socials, resume } from '../data/content'
import { useTypewriter } from '../lib/hooks'
import { useTheme } from '../theme'

/* ============================================================
   FLOATING ISLAND — a fully interactive low-poly 3D world.
   Drag to orbit, it slowly turns on its own, and floating
   markers jump you to sections. Recolors for day / dusk.
   ============================================================ */

const PALETTES = {
  light: {
    ambient: 0.85,
    ambientColor: '#fff3e2',
    sun: 2.1,
    sunColor: '#fff0d2',
    sunPos: [6, 9, 4],
    fill: 0.4,
    fillColor: '#cfe0ff',
    grass: '#9bb068',
    grassRim: '#85994f',
    soil: '#8a6a48',
    rockUnder: '#705339',
    trunk: '#6b4a32',
    foliageA: '#6f8a45',
    foliageB: '#88a356',
    house: '#efe3cf',
    roof: '#c1502e',
    door: '#5a3d2b',
    rock: '#9c968a',
    water: '#4fa093',
    cloud: '#fcf8f0',
    windowEmissive: 0,
    glow: '#f0c987',
    glowIntensity: 0,
  },
  dark: {
    ambient: 0.5,
    ambientColor: '#5c5f86',
    sun: 0.95,
    sunColor: '#9fb2e0',
    sunPos: [-5, 8, 3],
    fill: 0.3,
    fillColor: '#34324f',
    grass: '#56683f',
    grassRim: '#45562f',
    soil: '#564432',
    rockUnder: '#443322',
    trunk: '#473325',
    foliageA: '#45562d',
    foliageB: '#566b36',
    house: '#39332b',
    roof: '#b5502f',
    door: '#221911',
    rock: '#5a554b',
    water: '#356b65',
    cloud: '#474561',
    windowEmissive: 1.6,
    glow: '#e8a45e',
    glowIntensity: 22,
  },
}

/* ---------- small building blocks ---------- */

function Tree({ position, scale = 1, p }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.45, 6]} />
        <meshStandardMaterial color={p.trunk} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <coneGeometry args={[0.42, 0.7, 7]} />
        <meshStandardMaterial color={p.foliageA} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.32, 0.55, 7]} />
        <meshStandardMaterial color={p.foliageB} flatShading roughness={0.85} />
      </mesh>
    </group>
  )
}

function House({ position, rotation, p }) {
  return (
    <group position={position} rotation={rotation}>
      {/* body */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.85, 0.6, 0.7]} />
        <meshStandardMaterial color={p.house} flatShading roughness={0.8} />
      </mesh>
      {/* roof */}
      <mesh position={[0, 0.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.72, 0.5, 4]} />
        <meshStandardMaterial color={p.roof} flatShading roughness={0.7} />
      </mesh>
      {/* door */}
      <mesh position={[0, 0.22, 0.36]}>
        <boxGeometry args={[0.18, 0.32, 0.02]} />
        <meshStandardMaterial color={p.door} roughness={0.9} />
      </mesh>
      {/* glowing window (emits at dusk) */}
      <mesh position={[0.28, 0.36, 0.36]}>
        <boxGeometry args={[0.16, 0.16, 0.02]} />
        <meshStandardMaterial
          color={p.glow}
          emissive={p.glow}
          emissiveIntensity={p.windowEmissive}
          roughness={0.6}
        />
      </mesh>
    </group>
  )
}

function Cloud({ position, scale = 1, p }) {
  return (
    <Float speed={1.1} rotationIntensity={0} floatIntensity={1.1}>
      <group position={position} scale={scale}>
        {[
          [0, 0, 0, 0.5],
          [0.42, -0.05, 0, 0.38],
          [-0.4, -0.04, 0.05, 0.34],
          [0.12, 0.16, -0.05, 0.32],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[r, 16, 16]} />
            <meshStandardMaterial color={p.cloud} flatShading roughness={1} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}

/* The island itself + everything growing on it */
function Island({ p }) {
  const trees = useMemo(
    () => [
      { position: [-1.5, 0.35, 0.9], scale: 1.05 },
      { position: [-1.9, 0.35, -0.4], scale: 0.85 },
      { position: [1.3, 0.35, 1.3], scale: 0.95 },
      { position: [1.85, 0.35, -0.6], scale: 1.1 },
      { position: [0.2, 0.35, -1.7], scale: 0.8 },
      { position: [-0.8, 0.35, -1.5], scale: 0.7 },
    ],
    [],
  )
  const rocks = useMemo(
    () => [
      { position: [1.0, 0.32, -1.4], s: 0.22 },
      { position: [-1.7, 0.32, 1.5], s: 0.16 },
      { position: [0.9, 0.3, 0.2], s: 0.13 },
    ],
    [],
  )

  return (
    <group>
      {/* grass cap */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.7, 2.55, 0.5, 9]} />
        <meshStandardMaterial color={p.grass} flatShading roughness={0.95} />
      </mesh>
      {/* soil rim */}
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[2.55, 2.1, 0.5, 9]} />
        <meshStandardMaterial color={p.soil} flatShading roughness={1} />
      </mesh>
      {/* rocky underside */}
      <mesh position={[0, -1.5, 0]} castShadow>
        <coneGeometry args={[2.1, 2.7, 9]} />
        <meshStandardMaterial color={p.rockUnder} flatShading roughness={1} />
      </mesh>

      {/* pond */}
      <mesh position={[-0.7, 0.36, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 20]} />
        <meshStandardMaterial color={p.water} roughness={0.25} metalness={0.2} />
      </mesh>

      {/* house */}
      <House position={[0.55, 0.35, 0.55]} rotation={[0, -0.5, 0]} p={p} />

      {trees.map((t, i) => (
        <Tree key={i} position={t.position} scale={t.scale} p={p} />
      ))}
      {rocks.map((r, i) => (
        <mesh key={i} position={r.position} scale={r.s} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={p.rock} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/* Floating clickable section markers */
function Marker({ position, label, target }) {
  const go = () => {
    const el = document.getElementById(target)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={1.4}>
      <group position={position}>
        {/* tether dot */}
        <mesh>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#c1502e" emissive="#c1502e" emissiveIntensity={0.6} />
        </mesh>
        <Html center distanceFactor={9} zIndexRange={[20, 0]}>
          <button
            onClick={go}
            className="group flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-bg/85 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-fg backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
          >
            {label}
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Html>
      </group>
    </Float>
  )
}

/* Gentle vertical bob for the whole island */
function Floater({ children }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.12
  })
  return <group ref={ref}>{children}</group>
}

function Scene({ theme }) {
  const p = PALETTES[theme] || PALETTES.light
  return (
    <Canvas shadows dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
      <PerspectiveCamera makeDefault position={[6.5, 4.2, 7]} fov={38} />

      <ambientLight intensity={p.ambient} color={p.ambientColor} />
      <directionalLight
        position={p.sunPos}
        intensity={p.sun}
        color={p.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 3, -4]} intensity={p.fill} color={p.fillColor} />
      {/* warm hearth glow (dusk only) */}
      {p.glowIntensity > 0 && (
        <pointLight position={[0.7, 0.5, 0.7]} intensity={p.glowIntensity} distance={4} color={p.glow} />
      )}

      <Suspense fallback={null}>
        <Floater>
          <Island p={p} />
          <Marker position={[-2.15, 1.55, 0.7]} label="About" target="about" />
          <Marker position={[2.25, 1.85, -0.5]} label="Work" target="work" />
          <Marker position={[0.1, 2.15, 1.5]} label="Contact" target="contact" />
          <Cloud position={[-3.2, 2.2, -1]} scale={0.8} p={p} />
          <Cloud position={[3.4, 1.4, 1.2]} scale={0.65} p={p} />
          <Cloud position={[1.6, 3.0, -2.4]} scale={0.55} p={p} />
        </Floater>

        {/* drifting little rocks for depth */}
        <Float speed={1.6} rotationIntensity={1.4} floatIntensity={1.6}>
          <mesh position={[3.1, -0.6, -1.4]} scale={0.18} castShadow>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={p.rock} flatShading roughness={1} />
          </mesh>
        </Float>
        <Float speed={2} rotationIntensity={1.6} floatIntensity={1.5}>
          <mesh position={[-3.3, -1.1, 0.8]} scale={0.13} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={p.soil} flatShading roughness={1} />
          </mesh>
        </Float>
      </Suspense>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.52}
        target={[0, 0.4, 0]}
      />
    </Canvas>
  )
}

/* Lightweight WebGL capability check (static fallback otherwise) */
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

/* ------------------------------- HERO ------------------------------- */
export default function Hero() {
  const { theme } = useTheme()
  const typed = useTypewriter(profile.roles)
  const hasWebGL = useHasWebGL()

  const fade = useMemo(
    () => ({
      hidden: { opacity: 0, y: 20 },
      show: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, delay: 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] },
      }),
    }),
    [],
  )

  return (
    <section id="home" className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      {/* ---- the 3D world (or a graceful fallback) ---- */}
      <div className="absolute inset-0">
        {hasWebGL ? (
          <Scene theme={theme} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="font-display text-[24vw] italic text-line">D</div>
          </div>
        )}
      </div>

      {/* readability scrims (theme-aware) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44"
        style={{ background: 'linear-gradient(to bottom, rgb(var(--bg) / 0.9), transparent)' }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        style={{ background: 'linear-gradient(to top, rgb(var(--bg)), rgb(var(--bg) / 0.7) 30%, transparent)' }}
      />

      {/* ---- overlaid editorial text ---- */}
      <div className="container-page pointer-events-none relative z-10 flex h-full flex-col justify-between py-24 md:py-28">
        {/* top: identity */}
        <div>
          <motion.p custom={0} variants={fade} initial="hidden" animate="show" className="eyebrow">
            {profile.kicker} — based in {profile.location}
          </motion.p>
          <motion.h1
            custom={1}
            variants={fade}
            initial="hidden"
            animate="show"
            className="mt-4 font-display text-[3.4rem] font-medium leading-[0.92] tracking-tightest text-fg sm:text-7xl lg:text-8xl"
          >
            {profile.firstName}
            <br />
            <span className="italic text-accent">{profile.lastName}</span>
          </motion.h1>
          <motion.p
            custom={2}
            variants={fade}
            initial="hidden"
            animate="show"
            className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-muted sm:text-sm"
            aria-live="polite"
          >
            {typed}
            <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-accent align-middle animate-blink" />
          </motion.p>
        </div>

        {/* bottom: pitch + actions */}
        <div className="max-w-xl">
          <motion.p
            custom={3}
            variants={fade}
            initial="hidden"
            animate="show"
            className="text-base leading-relaxed text-muted text-pretty"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            custom={4}
            variants={fade}
            initial="hidden"
            animate="show"
            className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3"
          >
            <a href="#work" className="btn group">
              View work
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a href="#contact" className="btn-outline">
              Get in touch
            </a>
            {resume?.url && resume.url !== '#' && (
              <a
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline ml-1 text-sm text-muted"
              >
                {resume.label}
              </a>
            )}
          </motion.div>

          <motion.ul
            custom={5}
            variants={fade}
            initial="hidden"
            animate="show"
            className="pointer-events-auto mt-8 flex items-center gap-3"
          >
            {socials.map(({ name, url, icon: Icon }) => (
              <li key={name}>
                <a
                  href={url}
                  target={url.startsWith('http') ? '_blank' : undefined}
                  rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={name}
                  className="btn-icon"
                >
                  <Icon className="h-[17px] w-[17px]" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>

      {/* drag hint + scroll cue */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-faint md:flex">
        <Compass className="h-3.5 w-3.5 animate-float" />
        Drag to explore
      </div>
      <a
        href="#about"
        aria-label="Scroll to about"
        className="group pointer-events-auto absolute bottom-6 right-6 z-10 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-faint transition-colors hover:text-accent md:flex"
      >
        Scroll
        <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
      </a>
    </section>
  )
}
