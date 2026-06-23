import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/*
 * A small procedural low-poly walker. No model files — just boxes and
 * spheres with a hand-rolled walk cycle. `walkRef.current` (0..1) is the
 * walk intensity, driven by how fast the page is being scrolled.
 */
export default function Character({ walkRef, colors }) {
  const root = useRef()
  const body = useRef()
  const lLeg = useRef()
  const rLeg = useRef()
  const lArm = useRef()
  const rArm = useRef()
  const phase = useRef(0)

  useFrame((state, delta) => {
    const w = walkRef?.current ?? 0
    // cadence speeds up while walking
    phase.current += delta * (3 + w * 9)
    const amp = 0.12 + w * 0.75
    const s = Math.sin(phase.current)
    const c = Math.cos(phase.current)

    if (lLeg.current) lLeg.current.rotation.x = s * amp
    if (rLeg.current) rLeg.current.rotation.x = -s * amp
    if (lArm.current) lArm.current.rotation.x = -s * amp * 0.85
    if (rArm.current) rArm.current.rotation.x = s * amp * 0.85
    if (body.current) body.current.position.y = 1.05 + Math.abs(c) * 0.05 * w
    // gentle idle bob when standing still (facing is handled by the parent)
    if (root.current) {
      root.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.02 * (1 - w)
    }
  })

  const { charSkin: skin, charCloth: cloth, accent } = colors

  return (
    <group ref={root}>
      {/* legs (pivot at the hips) */}
      <group ref={lLeg} position={[-0.16, 0.55, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[0.18, 0.56, 0.2]} />
          <meshStandardMaterial color={cloth} flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.57, 0.04]}>
          <boxGeometry args={[0.19, 0.12, 0.3]} />
          <meshStandardMaterial color={accent} flatShading roughness={0.7} />
        </mesh>
      </group>
      <group ref={rLeg} position={[0.16, 0.55, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[0.18, 0.56, 0.2]} />
          <meshStandardMaterial color={cloth} flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.57, 0.04]}>
          <boxGeometry args={[0.19, 0.12, 0.3]} />
          <meshStandardMaterial color={accent} flatShading roughness={0.7} />
        </mesh>
      </group>

      {/* torso + head + arms */}
      <group ref={body} position={[0, 1.05, 0]}>
        <mesh>
          <boxGeometry args={[0.52, 0.72, 0.32]} />
          <meshStandardMaterial color={accent} flatShading roughness={0.7} />
        </mesh>
        {/* head */}
        <mesh position={[0, 0.62, 0]}>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshStandardMaterial color={skin} flatShading roughness={0.85} />
        </mesh>
        {/* hair cap */}
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.275, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={cloth} flatShading roughness={0.95} />
        </mesh>

        {/* arms (pivot at the shoulders) */}
        <group ref={lArm} position={[-0.34, 0.28, 0]}>
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.16]} />
            <meshStandardMaterial color={accent} flatShading roughness={0.7} />
          </mesh>
        </group>
        <group ref={rArm} position={[0.34, 0.28, 0]}>
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.16]} />
            <meshStandardMaterial color={accent} flatShading roughness={0.7} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
