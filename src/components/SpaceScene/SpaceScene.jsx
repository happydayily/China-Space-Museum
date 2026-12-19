import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { TextureLoader } from 'three'

const vertexShader = `
  varying vec2 tex;
  varying vec3 facing;
  void main() {
    tex = uv;
    facing = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D mosaic;
  varying vec2 tex;
  varying vec3 facing;
  void main() {
    vec3 n = normalize(facing);
    vec3 sun = normalize(vec3(-0.85, 0.65, 0.28));
    float day = smoothstep(-0.24, 0.86, dot(n, sun));
    vec3 ground = texture2D(mosaic, vec2(tex.x, min(tex.y, 0.931))).rgb;
    vec3 cool = ground * vec3(0.76, 0.91, 1.08) + vec3(0.0, 0.06, 0.14);
    vec3 surface = mix(vec3(0.018, 0.05, 0.105) + 0.065 * ground, cool, day);
    float horizon = pow(1.0 - max(0.0, n.z), 3.0);
    surface += vec3(0.26, 0.61, 0.93) * horizon * (0.36 + day);
    gl_FragColor = vec4(surface, 1.0);
  }
`

function Earth({ texture, moving }) {
  const mesh = useRef(null)
  const map = useLoader(TextureLoader, texture)
  const uniforms = useMemo(() => ({ mosaic: { value: map } }), [map])
  const radius = useThree(state => state.viewport.width / 2)
  const invalidate = useThree(state => state.invalidate)

  useEffect(() => {
    if (!moving) return
    const timer = setInterval(() => {
      if (document.hidden) return
      mesh.current.rotation.y += 0.0012
      invalidate()
    }, 1000 / 24)
    return () => clearInterval(timer)
  }, [moving, invalidate])

  return (
    <group rotation={[0.42, 0, -0.22]}>
      <mesh ref={mesh} rotation-y={-3.54} scale={radius}>
        <sphereGeometry args={[1, 112, 80]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
    </group>
  )
}

export default function SpaceScene(props) {
  return (
    <Canvas orthographic camera={{ position: [0, 0, 1000], zoom: 1, far: 2000 }}
      frameloop="demand" dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <Earth {...props} />
    </Canvas>
  )
}
