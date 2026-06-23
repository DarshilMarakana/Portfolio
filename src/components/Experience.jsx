import { useRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll, Float, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Character from './Character'
import { sections } from '../data/content'

/* ============================================================
   THE TOWN — a low-poly town you walk through on a winding road.
   Each landmark is a real building/object for that stage; the
   sun, sky, clouds, trees and grass make it a place, not a void.
   ============================================================ */

const N = sections.length

// Winding road control points (the character travels this curve)
const CURVE = new THREE.CatmullRomCurve3(
  [
    [0, 0, 10],
    [-7, 0, -5],
    [6, 0, -19],
    [-6, 0, -33],
    [7, 0, -48],
    [-5, 0, -62],
    [2, 0, -76],
    [0, 0, -96], // road straightens to centre...
    [0, 0, -122], // ...and runs straight, deep into the city
    [0, 0, -150],
  ].map((p) => new THREE.Vector3(...p)),
  false,
  'catmullrom',
  0.5,
)
// where the city avenue (straight, along -Z, x≈0) begins
const AVENUE_Z = -100

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const perpOf = (t) => new THREE.Vector3(t.z, 0, -t.x).normalize()

/* ---------- day / night palettes ---------- */
const PAL = {
  light: {
    night: false,
    skyTop: '#9ccbf0', skyBottom: '#eaf4fc',
    ambient: 0.95, ambientCol: '#fff4e8',
    hemiSky: '#cfe6ff', hemiGround: '#7b8a4f',
    sun: 1.5, sunCol: '#fff2cf', sunPos: [-14, 30, 30], sunBall: '#fff0a6', sunBallPos: [-26, 13, -96],
    grass: '#8bb15c', grassDk: '#789a4c', road: '#a39a8c', roadLine: '#efe8d6',
    wall: '#efe4d0', wall2: '#e3d3b8', wood: '#b07a48', glass: '#bfe0ef',
    windowGlow: 0, cloud: '#fdfaf3', lampGlow: 0,
    trunk: '#6b4a32', foliageA: '#5f8a44', foliageB: '#7ba055',
    charSkin: '#eab98e', charCloth: '#3a342c', charAccent: '#ff7a5c',
    stone: '#d8cdb8', metal: '#9aa0a6', hill: '#86ab59', starOpacity: 0,
  },
  dark: {
    night: true,
    skyTop: '#171f48', skyBottom: '#43528a',
    ambient: 0.82, ambientCol: '#b2bce6',
    hemiSky: '#4a5a92', hemiGround: '#1c2218',
    sun: 0.7, sunCol: '#cdd6ff', sunPos: [14, 26, 28], sunBall: '#f0f3ff', sunBallPos: [-26, 16, -96],
    grass: '#495b3e', grassDk: '#3d4f33', road: '#3b3934', roadLine: '#5c574e',
    wall: '#534e45', wall2: '#49443c', wood: '#6a4a32', glass: '#3b4451',
    windowGlow: 2.4, cloud: '#525a7c', lampGlow: 1.7,
    trunk: '#54402f', foliageA: '#475e31', foliageB: '#56713f',
    charSkin: '#e0b389', charCloth: '#566080', charAccent: '#ff8a6c',
    stone: '#5a5444', metal: '#7c828c', hill: '#3c4d32', starOpacity: 0.9,
  },
}

/* ---------- gradient sky ---------- */
const SKY_VERT = `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`
const SKY_FRAG = `uniform vec3 top; uniform vec3 bottom; varying vec3 vPos;
  void main(){ float h = normalize(vPos).y*0.5+0.5; gl_FragColor = vec4(mix(bottom, top, smoothstep(0.0,1.0,h)), 1.0); }`

function Sky({ p }) {
  const { scene } = useThree()
  const uniforms = useMemo(
    () => ({ top: { value: new THREE.Color(p.skyTop) }, bottom: { value: new THREE.Color(p.skyBottom) } }),
    [],
  )
  useEffect(() => {
    uniforms.top.value.set(p.skyTop)
    uniforms.bottom.value.set(p.skyBottom)
    scene.background = new THREE.Color(p.skyBottom)
    scene.fog = new THREE.Fog(p.skyBottom, 34, 110)
  }, [p, scene, uniforms])
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[200, 32, 16]} />
      <shaderMaterial uniforms={uniforms} vertexShader={SKY_VERT} fragmentShader={SKY_FRAG} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

function Stars({ p }) {
  const pos = useMemo(() => {
    const a = new Float32Array(300 * 3)
    for (let i = 0; i < 300; i++) {
      const r = 150
      const th = Math.random() * Math.PI * 2
      const ph = Math.random() * Math.PI * 0.5
      a[i * 3] = Math.cos(th) * Math.sin(ph) * r
      a[i * 3 + 1] = Math.cos(ph) * r * 0.8 + 20
      a[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * r
    }
    return a
  }, [])
  if (p.starOpacity <= 0) return null
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={300} array={pos} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.5} color="#fff" transparent opacity={p.starOpacity} depthWrite={false} />
    </points>
  )
}

function Sun({ p }) {
  return (
    <group position={p.sunBallPos}>
      {/* disc */}
      <mesh>
        <sphereGeometry args={[p.night ? 4.5 : 5.5, 32, 32]} />
        <meshBasicMaterial color={p.sunBall} fog={false} toneMapped={false} />
      </mesh>
      {/* soft halo */}
      <mesh>
        <sphereGeometry args={[p.night ? 6.5 : 8, 32, 32]} />
        <meshBasicMaterial color={p.sunBall} transparent opacity={p.night ? 0.16 : 0.22} depthWrite={false} fog={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[p.night ? 10 : 12, 32, 32]} />
        <meshBasicMaterial color={p.sunBall} transparent opacity={0.07} depthWrite={false} fog={false} />
      </mesh>
      {/* moon craters (night only) */}
      {p.night && (
        <group>
          <mesh position={[1.1, 0.6, 3.2]}>
            <circleGeometry args={[0.7, 16]} />
            <meshBasicMaterial color="#c9cfe8" fog={false} />
          </mesh>
          <mesh position={[-1.2, -0.9, 3.2]}>
            <circleGeometry args={[0.5, 16]} />
            <meshBasicMaterial color="#c9cfe8" fog={false} />
          </mesh>
          <mesh position={[0.4, -1.4, 3.2]}>
            <circleGeometry args={[0.35, 16]} />
            <meshBasicMaterial color="#c9cfe8" fog={false} />
          </mesh>
        </group>
      )}
    </group>
  )
}

function Spin({ speed = 0.4, axis = 'y', children, ...props }) {
  const ref = useRef()
  useFrame((_, dt) => ref.current && (ref.current.rotation[axis] += dt * speed))
  return <group ref={ref} {...props}>{children}</group>
}

function Cloud({ position, scale = 1, p }) {
  const ref = useRef()
  useFrame((s) => ref.current && (ref.current.position.x = position[0] + Math.sin(s.clock.elapsedTime * 0.05 + position[2]) * 3))
  return (
    <group ref={ref} position={position} scale={scale}>
      {[[0, 0, 0, 1.1], [1.3, -0.1, 0, 0.8], [-1.2, -0.1, 0.2, 0.75], [0.4, 0.4, -0.2, 0.7]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 14, 14]} />
          <meshStandardMaterial color={p.cloud} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Tree({ position, scale, p }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 0.9, 6]} />
        <meshStandardMaterial color={p.trunk} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.86, 1.0, 8]} />
        <meshStandardMaterial color={p.foliageA} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.4, 0]} castShadow>
        <coneGeometry args={[0.68, 1.05, 8]} />
        <meshStandardMaterial color={p.foliageB} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow>
        <coneGeometry args={[0.48, 0.9, 8]} />
        <meshStandardMaterial color={p.foliageA} flatShading roughness={0.9} />
      </mesh>
    </group>
  )
}

function Lamp({ position, p }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.2, 6]} />
        <meshStandardMaterial color={p.metal} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#ffe6a8" emissive="#ffd27a" emissiveIntensity={p.lampGlow ? 2.2 : 0.2} toneMapped={false} />
      </mesh>
      {p.lampGlow > 0 && <pointLight position={[0, 2.3, 0]} intensity={6} distance={10} color="#ffcf86" />}
    </group>
  )
}

/* ============================================================
   Landmark buildings — one per stage
   ============================================================ */
function Window({ x, y, z = 0.41, p }) {
  return (
    <mesh position={[x, y, z]}>
      <planeGeometry args={[0.34, 0.42]} />
      <meshStandardMaterial color={p.glass} emissive={'#ffd98a'} emissiveIntensity={p.windowGlow} roughness={0.4} />
    </mesh>
  )
}

function WelcomeGate({ accent, p }) {
  return (
    <group>
      {[-1.6, 1.6].map((x, i) => (
        <mesh key={i} position={[x, 1.1, 0]} castShadow>
          <boxGeometry args={[0.3, 2.2, 0.3]} />
          <meshStandardMaterial color={p.wood} flatShading roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.3, 0]} castShadow>
        <boxGeometry args={[3.8, 0.4, 0.4]} />
        <meshStandardMaterial color={p.wood} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.75, 0.05]}>
        <boxGeometry args={[2.4, 0.7, 0.08]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} flatShading />
      </mesh>
      <Float speed={2} floatIntensity={1.2}>
        <mesh position={[0, 3.1, 0]}>
          <coneGeometry args={[0.3, 0.5, 4]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} flatShading />
        </mesh>
      </Float>
    </group>
  )
}

function House({ accent, p }) {
  return (
    <group>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[2.6, 1.7, 2.2]} />
        <meshStandardMaterial color={p.wall} flatShading roughness={0.85} />
      </mesh>
      {/* pyramid roof */}
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.0, 1.2, 4]} />
        <meshStandardMaterial color={accent} flatShading roughness={0.75} />
      </mesh>
      <mesh position={[0.75, 1.7, 0]} castShadow>
        <boxGeometry args={[0.3, 0.5, 0.3]} />
        <meshStandardMaterial color={p.wood} flatShading />
      </mesh>
      <mesh position={[0, 0.55, 1.11]}>
        <boxGeometry args={[0.5, 0.9, 0.04]} />
        <meshStandardMaterial color={p.wood} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[-0.7, 1.0, 1.11]}>
        <planeGeometry args={[0.5, 0.5]} />
        <meshStandardMaterial color={p.glass} emissive="#ffd98a" emissiveIntensity={p.windowGlow} roughness={0.4} />
      </mesh>
      <mesh position={[0.7, 1.0, 1.11]}>
        <planeGeometry args={[0.5, 0.5]} />
        <meshStandardMaterial color={p.glass} emissive="#ffd98a" emissiveIntensity={p.windowGlow} roughness={0.4} />
      </mesh>
    </group>
  )
}

function Workshop({ accent, p }) {
  return (
    <group>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[3, 1.8, 2.4]} />
        <meshStandardMaterial color={p.wall2} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <boxGeometry args={[3.2, 0.18, 2.6]} />
        <meshStandardMaterial color={p.metal} flatShading roughness={0.7} />
      </mesh>
      {/* garage door */}
      <mesh position={[0, 0.7, 1.21]}>
        <boxGeometry args={[1.6, 1.3, 0.06]} />
        <meshStandardMaterial color={accent} flatShading roughness={0.6} />
      </mesh>
      {/* floating cog = skills */}
      <Float speed={2} floatIntensity={1}>
        <Spin speed={0.8} position={[0, 2.9, 0]}>
          <mesh>
            <torusGeometry args={[0.5, 0.18, 8, 18]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} flatShading roughness={0.5} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} position={[Math.cos((k / 6) * Math.PI * 2) * 0.62, Math.sin((k / 6) * Math.PI * 2) * 0.62, 0]}>
              <boxGeometry args={[0.16, 0.16, 0.3]} />
              <meshStandardMaterial color={accent} flatShading />
            </mesh>
          ))}
        </Spin>
      </Float>
    </group>
  )
}

function ProjectPlaza({ accent, p }) {
  // three "monitors" on stands = projects
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[2.4, 2.5, 0.2, 24]} />
        <meshStandardMaterial color={p.stone} flatShading roughness={0.9} />
      </mesh>
      {[-1.3, 0, 1.3].map((x, i) => (
        <Float key={i} speed={1.6} floatIntensity={0.7} rotationIntensity={0.15}>
          <group position={[x, 1.4, i === 1 ? 0.3 : 0]} rotation={[0, -x * 0.25, 0]}>
            <mesh position={[0, -0.7, 0]}>
              <cylinderGeometry args={[0.06, 0.1, 0.7, 8]} />
              <meshStandardMaterial color={p.metal} flatShading />
            </mesh>
            <mesh>
              <boxGeometry args={[0.95, 0.65, 0.08]} />
              <meshStandardMaterial color={p.wall2} flatShading roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[0.8, 0.5]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} roughness={0.4} />
            </mesh>
          </group>
        </Float>
      ))}
    </group>
  )
}

function OfficeTowers({ accent, p }) {
  const towers = [[-1.5, 3.4, 0], [0.2, 4.6, -0.3], [1.7, 2.8, 0.2]]
  return (
    <group>
      {towers.map(([x, h, z], i) => (
        <group key={i} position={[x, h / 2, z]}>
          <mesh castShadow>
            <boxGeometry args={[1.1, h, 1.1]} />
            <meshStandardMaterial color={i === 1 ? p.wall2 : p.wall} flatShading roughness={0.8} />
          </mesh>
          <mesh position={[0, h / 2 + 0.05, 0]}>
            <boxGeometry args={[1.15, 0.12, 1.15]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.3} flatShading />
          </mesh>
          {/* window grid (front) */}
          {Array.from({ length: Math.floor(h) }).map((_, r) =>
            [-0.28, 0.28].map((wx, c) => (
              <mesh key={`${r}-${c}`} position={[wx, r - h / 2 + 0.7, 0.56]}>
                <planeGeometry args={[0.28, 0.34]} />
                <meshStandardMaterial color={p.glass} emissive="#ffd98a" emissiveIntensity={p.windowGlow} roughness={0.4} />
              </mesh>
            )),
          )}
        </group>
      ))}
    </group>
  )
}

function University({ accent, p }) {
  return (
    <group>
      {/* steps + base */}
      <mesh position={[0, 0.15, 1.2]}>
        <boxGeometry args={[4.2, 0.3, 1]} />
        <meshStandardMaterial color={p.stone} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[4.4, 2, 2.4]} />
        <meshStandardMaterial color={p.wall} flatShading roughness={0.85} />
      </mesh>
      {/* columns */}
      {[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => (
        <mesh key={i} position={[x, 1.1, 1.25]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 2, 10]} />
          <meshStandardMaterial color={p.wall2} flatShading roughness={0.8} />
        </mesh>
      ))}
      {/* pediment */}
      <mesh position={[0, 2.5, 1.0]} rotation={[0, 0, Math.PI]} castShadow>
        <coneGeometry args={[2.5, 0.9, 3]} />
        <meshStandardMaterial color={p.wall2} flatShading roughness={0.8} />
      </mesh>
      {/* clock/bell tower */}
      <mesh position={[0, 3.0, -0.3]} castShadow>
        <boxGeometry args={[1, 1.6, 1]} />
        <meshStandardMaterial color={p.wall} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.1, -0.3]} castShadow>
        <coneGeometry args={[0.8, 1, 4]} />
        <meshStandardMaterial color={accent} flatShading roughness={0.7} />
      </mesh>
      {/* the graduation cap — the degree */}
      <Float speed={1.6} floatIntensity={1.4} rotationIntensity={0.4}>
        <group position={[0, 5.6, -0.3]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.34, 0.42, 0.34, 8]} />
            <meshStandardMaterial color="#1c1c22" flatShading />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[1.15, 0.08, 1.15]} />
            <meshStandardMaterial color="#1c1c22" flatShading />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.34, -0.02, 0.34]}>
            <cylinderGeometry args={[0.015, 0.015, 0.34, 6]} />
            <meshStandardMaterial color={accent} />
          </mesh>
        </group>
      </Float>
    </group>
  )
}

function PostOffice({ accent, p }) {
  return (
    <group>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[2.4, 1.7, 2]} />
        <meshStandardMaterial color={p.wall} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <boxGeometry args={[2.7, 0.25, 2.3]} />
        <meshStandardMaterial color={accent} flatShading roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.55, 1.01]}>
        <boxGeometry args={[0.6, 0.95, 0.04]} />
        <meshStandardMaterial color={p.wood} flatShading />
      </mesh>
      {/* mailbox */}
      <group position={[1.6, 0, 1]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 1, 8]} />
          <meshStandardMaterial color={p.metal} flatShading />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.45, 0.4, 0.32]} />
          <meshStandardMaterial color={accent} flatShading roughness={0.6} />
        </mesh>
      </group>
      {/* floating paper plane */}
      <Float speed={2.4} floatIntensity={1.4} rotationIntensity={0.5}>
        <mesh position={[0, 2.8, 0]} rotation={[0.2, 0.5, Math.PI / 6]}>
          <tetrahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} flatShading />
        </mesh>
      </Float>
    </group>
  )
}

function Landmark({ kind, accent, p }) {
  switch (kind) {
    case 'intro': return <WelcomeGate accent={accent} p={p} />
    case 'about': return <House accent={accent} p={p} />
    case 'skills': return <Workshop accent={accent} p={p} />
    case 'projects': return <ProjectPlaza accent={accent} p={p} />
    case 'experience': return <OfficeTowers accent={accent} p={p} />
    case 'journey': return <University accent={accent} p={p} />
    default: return <PostOffice accent={accent} p={p} />
  }
}

/* Place a landmark beside the road at its stage's point on the curve */
function StageLandmark({ index, p }) {
  const { pos, rotY } = useMemo(() => {
    const u = clamp01(index / (N - 1))
    const point = CURVE.getPointAt(u)
    const tan = CURVE.getTangentAt(u)
    const perp = perpOf(tan)
    const side = index % 2 === 0 ? 1 : -1
    const place = point.clone().addScaledVector(perp, side * 6.5)
    // face the road (toward the centre line)
    const toRoad = point.clone().sub(place)
    return { pos: [place.x, 0, place.z], rotY: Math.atan2(toRoad.x, toRoad.z) }
  }, [index])

  const accent = sections[index].accent
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Landmark kind={sections[index].key} accent={accent} p={p} />
      {/* a little plot of grass + accent path marker */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.6]}>
        <circleGeometry args={[0.9, 24]} />
        <meshBasicMaterial color={accent} transparent opacity={0.25} />
      </mesh>
      {p.windowGlow > 0 && <pointLight position={[0, 2.2, 2]} intensity={6} distance={10} color={accent} />}
    </group>
  )
}

/* ---------- modern city at the journey's end ---------- */
const CITY_GLASS = { light: '#9fb6c6', dark: '#3b4759' }

function Tower({ t, p, theme }) {
  const glass = CITY_GLASS[theme]
  const facade = t.tone === 0 ? p.wall : t.tone === 1 ? p.wall2 : p.stone
  const rows = Math.min(12, Math.max(3, Math.floor(t.h / 2.6)))
  const cols = 2
  return (
    <group position={[t.x, 0, t.z]} rotation={[0, t.rot, 0]}>
      {/* podium */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[t.w + 0.5, 0.9, t.d + 0.5]} />
        <meshStandardMaterial color={facade} roughness={0.8} metalness={0.1} />
      </mesh>
      {/* shaft */}
      <mesh position={[0, t.h / 2 + 0.9, 0]}>
        <boxGeometry args={[t.w, t.h, t.d]} />
        <meshStandardMaterial color={facade} roughness={0.6} metalness={0.2} />
      </mesh>
      {/* corner pilasters for depth */}
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz], k) => (
        <mesh key={`pil${k}`} position={[(sx * t.w) / 2, t.h / 2 + 0.9, (sz * t.d) / 2]}>
          <boxGeometry args={[0.18, t.h, 0.18]} />
          <meshStandardMaterial color={facade} roughness={0.7} metalness={0.15} />
        </mesh>
      ))}
      {/* horizontal floor ledges */}
      {Array.from({ length: Math.max(2, Math.round(t.h / 3.5)) }).map((_, b) => (
        <mesh key={`band${b}`} position={[0, (b + 1) * 3.5 - 0.4, 0]}>
          <boxGeometry args={[t.w + 0.16, 0.16, t.d + 0.16]} />
          <meshStandardMaterial color={p.metal} roughness={0.6} metalness={0.45} />
        </mesh>
      ))}
      {/* setback crown */}
      <mesh position={[0, t.h + 1.4, 0]}>
        <boxGeometry args={[t.w * 0.72, 1, t.d * 0.72]} />
        <meshStandardMaterial color={facade} roughness={0.55} metalness={0.3} />
      </mesh>
      {/* glass curtain (front + back) */}
      {[t.d / 2 + 0.015, -t.d / 2 - 0.015].map((zz, fi) => (
        <mesh key={fi} position={[0, t.h / 2 + 0.9, zz]} rotation={[0, fi ? Math.PI : 0, 0]}>
          <planeGeometry args={[t.w * 0.84, t.h * 0.9]} />
          <meshStandardMaterial color={glass} roughness={0.12} metalness={0.75} />
        </mesh>
      ))}
      {/* lit windows */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const lit = (r * 7 + c * 3 + t.seed) % 5 < 3
          return (
            <mesh key={`${r}-${c}`} position={[(c - (cols - 1) / 2) * (t.w / cols) * 0.92, r * (t.h / rows) + 1.8, t.d / 2 + 0.04]}>
              <planeGeometry args={[(t.w / cols) * 0.5, (t.h / rows) * 0.5]} />
              <meshStandardMaterial
                color={glass}
                emissive={p.night && lit ? '#ffe0a0' : '#000000'}
                emissiveIntensity={p.night && lit ? p.windowGlow : 0}
                roughness={0.3}
                metalness={0.4}
                toneMapped={false}
              />
            </mesh>
          )
        }),
      )}
      {/* rooftop unit + antenna */}
      <mesh position={[t.w * 0.18, t.h + 1.2, 0]}>
        <boxGeometry args={[t.w * 0.45, 0.6, t.d * 0.45]} />
        <meshStandardMaterial color={p.metal} roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[-t.w * 0.22, t.h + 1.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 6]} />
        <meshStandardMaterial color={p.metal} />
      </mesh>
      <mesh position={[-t.w * 0.22, t.h + 2.6, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#ff5a5a" toneMapped={false} />
      </mesh>
      {/* ground-floor entrance + awning */}
      <mesh position={[0, 1.15, t.d / 2 + 0.07]}>
        <boxGeometry args={[t.w * 0.55, 1.7, 0.12]} />
        <meshStandardMaterial color="#15151b" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 2.05, t.d / 2 + 0.4]}>
        <boxGeometry args={[t.w * 0.66, 0.12, 0.7]} />
        <meshStandardMaterial color={p.metal} roughness={0.6} metalness={0.5} />
      </mesh>
      {p.night && (
        <mesh position={[0, 1.15, t.d / 2 + 0.14]}>
          <planeGeometry args={[t.w * 0.5, 1.3]} />
          <meshStandardMaterial color="#ffe6b0" emissive="#ffe6b0" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

/* The city avenue — buildings line both sides of a road that continues
   straight into the city (and the haze), so the journey leads onward. */
function City({ p, theme }) {
  const E = useMemo(() => CURVE.getPointAt(1), [])
  const towers = useMemo(() => {
    const out = []
    let seed = 0
    // taller + richer the deeper into the city you walk
    const push = (z, x, baseH) => {
      const depth = Math.max(0, AVENUE_Z - z)
      const h = baseH + depth * 0.22 + Math.random() * 7
      out.push({
        x, z, h,
        w: 2.4 + Math.random() * 1.4,
        d: 2.4 + Math.random() * 1.2,
        tone: seed % 3,
        rot: x > 0 ? -Math.PI / 2 : Math.PI / 2, // face the avenue (windows toward the street)
        seed: seed++,
      })
    }
    // front row, both sides
    for (let i = 0; i < 12; i++) {
      const z = AVENUE_Z - 1 - i * 9
      push(z, 5.8 + Math.random() * 1.5, 8)
      push(z, -(5.8 + Math.random() * 1.5), 8)
    }
    // taller back row, both sides
    for (let i = 0; i < 8; i++) {
      const z = AVENUE_Z - 6 - i * 13
      push(z, 13 + Math.random() * 4.5, 13)
      push(z, -(13 + Math.random() * 4.5), 13)
    }
    return out
  }, [E])

  // road + sidewalks continue straight from the curve's end into the haze
  const len = 140
  const cz = E.z - len / 2 + 4
  return (
    <group>
      <mesh position={[E.x, 0.02, cz]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, len]} />
        <meshStandardMaterial color={p.road} roughness={0.92} />
      </mesh>
      <mesh position={[E.x, 0.03, cz]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, len]} />
        <meshStandardMaterial color={p.roadLine} />
      </mesh>
      {[-2.7, 2.7].map((sx, i) => (
        <mesh key={i} position={[E.x + sx, 0.05, cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, len]} />
          <meshStandardMaterial color={p.stone} roughness={0.9} />
        </mesh>
      ))}
      {towers.map((t, i) => (
        <Tower key={i} t={t} p={p} theme={theme} />
      ))}
    </group>
  )
}

/* ---------- road + ground ---------- */
function Road({ p }) {
  const geom = useMemo(() => {
    const seg = 240
    const half = 1.9
    const pos = []
    const idx = []
    for (let i = 0; i <= seg; i++) {
      const u = i / seg
      const point = CURVE.getPointAt(u)
      const perp = perpOf(CURVE.getTangentAt(u))
      const l = point.clone().addScaledVector(perp, half)
      const r = point.clone().addScaledVector(perp, -half)
      pos.push(l.x, 0.02, l.z, r.x, 0.02, r.z)
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])

  const lineGeom = useMemo(() => {
    const seg = 240
    const half = 0.08
    const pos = []
    const idx = []
    for (let i = 0; i <= seg; i++) {
      const u = i / seg
      const point = CURVE.getPointAt(u)
      const perp = perpOf(CURVE.getTangentAt(u))
      const l = point.clone().addScaledVector(perp, half)
      const r = point.clone().addScaledVector(perp, -half)
      pos.push(l.x, 0.03, l.z, r.x, 0.03, r.z)
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    return g
  }, [])

  return (
    <group>
      <mesh geometry={geom} receiveShadow>
        <meshStandardMaterial color={p.road} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={lineGeom}>
        <meshBasicMaterial color={p.roadLine} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Ground({ p }) {
  // hills only far off to the sides so they never block the road/character
  const hills = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const side = i % 2 === 0 ? 1 : -1
        return { pos: [side * (38 + Math.random() * 36), -1.6, 6 - Math.random() * 230], s: 9 + Math.random() * 14 }
      }),
    [],
  )
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -95]} receiveShadow>
        <planeGeometry args={[280, 400]} />
        <meshStandardMaterial color={p.grass} roughness={1} />
      </mesh>
      {hills.map((h, i) => (
        <mesh key={i} position={h.pos} scale={[h.s, h.s * 0.4, h.s]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color={p.hill} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Scenery({ p }) {
  // scatter trees, avoiding the road
  const trees = useMemo(() => {
    const samples = Array.from({ length: 60 }, (_, i) => CURVE.getPointAt(i / 59))
    const out = []
    let guard = 0
    while (out.length < 30 && guard < 400) {
      guard++
      const x = (Math.random() - 0.5) * 60
      const z = 8 - Math.random() * 92
      const v = new THREE.Vector3(x, 0, z)
      const near = samples.some((s) => s.distanceTo(v) < 4.5)
      const onPlot = out.some((t) => Math.hypot(t.position[0] - x, t.position[2] - z) < 3)
      if (!near && !onPlot) out.push({ position: [x, 0, z], scale: 0.7 + Math.random() * 0.8 })
    }
    return out
  }, [])

  const lamps = useMemo(
    () => Array.from({ length: 11 }, (_, i) => {
      const u = (i + 0.5) / 11
      const point = CURVE.getPointAt(u)
      const perp = perpOf(CURVE.getTangentAt(u))
      const side = i % 2 === 0 ? 1 : -1
      const pl = point.clone().addScaledVector(perp, side * 2.6)
      return [pl.x, 0, pl.z]
    }),
    [],
  )

  // low bushes lining the road for foreground depth
  const bushes = useMemo(() => {
    const out = []
    for (let i = 0; i < 26; i++) {
      const u = (i + 0.3) / 26
      const point = CURVE.getPointAt(u)
      const perp = perpOf(CURVE.getTangentAt(u))
      const side = i % 2 === 0 ? 1 : -1
      const pl = point.clone().addScaledVector(perp, side * (2.5 + Math.random() * 1.4))
      out.push({ pos: [pl.x, 0, pl.z], s: 0.4 + Math.random() * 0.4 })
    }
    return out
  }, [])

  return (
    <group>
      {trees.map((t, i) => <Tree key={i} position={t.position} scale={t.scale} p={p} />)}
      {lamps.map((l, i) => <Lamp key={i} position={l} p={p} />)}
      {bushes.map((b, i) => (
        <group key={i} position={b.pos} scale={b.s}>
          {[[0, 0.3, 0, 0.5], [0.45, 0.22, 0.1, 0.38], [-0.4, 0.24, -0.1, 0.34]].map(([x, y, z, r], k) => (
            <mesh key={k} position={[x, y, z]} castShadow>
              <icosahedronGeometry args={[r, 0]} />
              <meshStandardMaterial color={k % 2 ? p.foliageA : p.foliageB} flatShading roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/* ============================================================
   Experience
   ============================================================ */
export default function Experience({ theme }) {
  const p = PAL[theme] || PAL.light
  const scroll = useScroll()
  const { camera } = useThree()

  const charGroup = useRef()
  const followLight = useRef()
  const sunRef = useRef()
  const worldRef = useRef()
  const sunTarget = useMemo(() => new THREE.Object3D(), [])
  const sunDir = useMemo(() => new THREE.Vector3(...p.sunPos).normalize(), [p])
  const walkRef = useRef(0)
  const camPos = useMemo(() => new THREE.Vector3(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  // optional ?o=0..1 to force the camera to a point (verification / deep-link)
  const forced = useMemo(() => {
    const o = new URLSearchParams(window.location.search).get('o')
    return o != null ? clamp01(parseFloat(o) || 0) : null
  }, [])

  // enable real shadows on every mesh in the world
  useEffect(() => {
    worldRef.current?.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [theme])

  useFrame((state, delta) => {
    const u = forced != null ? forced : clamp01(scroll.offset)
    const point = CURVE.getPointAt(u)
    const tan = CURVE.getTangentAt(u)

    if (charGroup.current) {
      charGroup.current.position.set(point.x, 0, point.z)
      charGroup.current.rotation.y = Math.atan2(tan.x, tan.z)
    }
    if (followLight.current) followLight.current.position.set(point.x, 4.5, point.z + 1)
    // sun/shadow camera follows the character so shadows stay crisp
    if (sunRef.current) sunRef.current.position.set(point.x + sunDir.x * 40, sunDir.y * 40, point.z + sunDir.z * 40)
    sunTarget.position.set(point.x, 0, point.z)
    sunTarget.updateMatrixWorld()

    const target = Math.min(1, Math.abs(scroll.delta) * 200)
    walkRef.current = THREE.MathUtils.damp(walkRef.current, target, 5, delta)

    // camera trails behind along the road, slightly to the side + above
    const perp = perpOf(tan)
    camPos.copy(point).addScaledVector(tan, -9.5).addScaledVector(perp, 1.8)
    camPos.y = 5.2
    camera.position.lerp(camPos, 1 - Math.exp(-4 * delta))
    look.copy(point).addScaledVector(tan, 6).setY(2.3)
    tmp.copy(look)
    camera.lookAt(tmp)
  })

  return (
    <group>
      <Sky p={p} />
      <Stars p={p} />
      <Sun p={p} />

      {/* image-based lighting for soft, realistic shading + glass reflections */}
      <Environment key={theme} resolution={128} frames={1}>
        <Lightformer intensity={p.night ? 0.5 : 1.8} form="rect" position={[0, 12, -18]} scale={[26, 14, 1]} color={p.skyTop} />
        <Lightformer intensity={p.night ? 1.6 : 4.5} form="circle" position={[sunDir.x * 18, sunDir.y * 18 + 6, sunDir.z * 18]} scale={[7, 7, 1]} color={p.sunBall} />
        <Lightformer intensity={p.night ? 0.25 : 0.8} form="rect" rotation={[Math.PI / 2, 0, 0]} position={[0, -8, 0]} scale={[50, 50, 1]} color={p.grass} />
      </Environment>

      <ambientLight intensity={p.ambient} color={p.ambientCol} />
      <hemisphereLight intensity={0.5} color={p.hemiSky} groundColor={p.hemiGround} />
      <primitive object={sunTarget} />
      <directionalLight
        ref={sunRef}
        intensity={p.sun}
        color={p.sunCol}
        target={sunTarget}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0004}
      />
      <pointLight ref={followLight} intensity={theme === 'dark' ? 8 : 1.5} distance={14} color="#ffdca8" />

      {[0, 1, 2].map((i) => (
        <Cloud key={i} position={[(i - 1) * 16, 16 + i * 2, -20 - i * 22]} scale={1.4 + i * 0.3} p={p} />
      ))}

      <group ref={worldRef}>
        <Ground p={p} />
        <Road p={p} />
        <Scenery p={p} />
        <City p={p} theme={theme} />

        {sections.map((s, i) => (
          <StageLandmark key={s.key} index={i} p={p} />
        ))}

        <group ref={charGroup}>
          <group scale={1.25}>
            <Character walkRef={walkRef} colors={p} />
          </group>
        </group>
      </group>
    </group>
  )
}
