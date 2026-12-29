import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

const bounds = { minX: -48, maxX: 28, minZ: -49, maxZ: 49 }
const carRadius = 0.92
const perimeterHeight = 8
const topSpeed = 13.9 // about 50 km/h when one scene unit represents one metre
const maxTireMarkPoints = 520

const stops = [
  { id: 'about', title: 'About Swastik', kanji: '道', position: [14, 7, 43], color: '#d95748' },
  { id: 'skills', title: 'Skills & tools', kanji: '技', position: [-1, 7, 21], color: '#e7b45d' },
  { id: 'retina', title: 'RetinaVision AI', kanji: '眼', position: [-9, 8, -34], color: '#9ac7d2' },
  { id: 'sentinal', title: 'Sentin-AL', kanji: '守', position: [-43, 7, -18], color: '#cf5260' },
  { id: 'journey', title: 'Hackathons & community', kanji: '縁', position: [17, 7, 5], color: '#b0bb7d' },
  { id: 'contact', title: 'Contact', kanji: '結', position: [-27, 7, 30], color: '#e8d7b4' },
]

function Torii({ position }) {
  return <group position={position}>
    <mesh position={[-2.4, 2.2, 0]} castShadow><boxGeometry args={[.34, 4.4, .38]} /><meshStandardMaterial color="#a7192f" roughness={.72} /></mesh>
    <mesh position={[2.4, 2.2, 0]} castShadow><boxGeometry args={[.34, 4.4, .38]} /><meshStandardMaterial color="#a7192f" roughness={.72} /></mesh>
    <mesh position={[0, 4.45, 0]} castShadow><boxGeometry args={[6.2, .42, .62]} /><meshStandardMaterial color="#bf263c" roughness={.62} /></mesh>
    <mesh position={[0, 3.82, 0]} castShadow><boxGeometry args={[4.7, .24, .4]} /><meshStandardMaterial color="#711526" roughness={.72} /></mesh>
  </group>
}

function Lantern({ position }) {
  return <group position={position}>
    <mesh position={[0, .85, 0]} castShadow><cylinderGeometry args={[.12, .16, 1.7, 6]} /><meshStandardMaterial color="#332a29" roughness={.9} /></mesh>
    <mesh position={[0, 1.8, 0]} castShadow><boxGeometry args={[.8, .72, .8]} /><meshStandardMaterial color="#332a29" roughness={.82} /></mesh>
    <mesh position={[0, 1.8, 0]}><boxGeometry args={[.68, .53, .68]} /><meshStandardMaterial color="#f3a449" emissive="#ff9a3b" emissiveIntensity={1.2} transparent opacity={.88} /></mesh>
    <mesh position={[0, 2.2, 0]} castShadow><coneGeometry args={[.62, .28, 4]} /><meshStandardMaterial color="#241d1d" roughness={.9} /></mesh>
  </group>
}

function Clouds() {
  const mesh = useRef(null)
  const puffs = useMemo(() => {
    const clusters = [
      [-39, 13, -26], [-13, 15, -45], [16, 14, -40], [32, 13, -5],
      [-39, 14, 14], [-22, 16, 39], [5, 14, 46], [30, 15, 34],
    ]
    return clusters.flatMap(([x, y, z], cluster) => {
      const size = 2.1 + (cluster % 3) * .32
      return [
        { x, y, z, sx: size * 1.6, sy: size * .48, sz: size * .72 },
        { x: x - size, y: y - .18, z: z + .12, sx: size, sy: size * .52, sz: size * .65 },
        { x: x + size * .85, y: y - .1, z: z - .08, sx: size * .95, sy: size * .5, sz: size * .68 },
        { x: x - size * .12, y: y + size * .28, z: z - .08, sx: size * .92, sy: size * .64, sz: size * .66 },
      ]
    })
  }, [])
  useEffect(() => {
    if (!mesh.current) return
    const puff = new THREE.Object3D()
    puffs.forEach((item, index) => {
      puff.position.set(item.x, item.y, item.z)
      puff.scale.set(item.sx, item.sy, item.sz)
      puff.updateMatrix()
      mesh.current.setMatrixAt(index, puff.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [puffs])
  return <instancedMesh ref={mesh} args={[undefined, undefined, puffs.length]} frustumCulled={false}>
    <sphereGeometry args={[1, 12, 8]} />
    <meshStandardMaterial color="#f7e8d0" roughness={1} />
  </instancedMesh>
}

function BMW({ scene, bodyRef, steering, velocity, heading }) {
  const model = useMemo(() => scene.clone(true), [scene])
  const wheels = useMemo(() => {
    const found = []
    model.traverse((object) => {
      if (object.name.includes('lod0_wheel_rim_') && !object.name.includes('__')) {
        const parent = object.parent
        const axleCenter = new THREE.Group()
        // Pivot at the center of this wheel, not the car's centerline. The GLB
        // stores each wheel's lateral offset in object.position.x.
        axleCenter.position.copy(object.position)
        parent.add(axleCenter)
        object.position.set(0, 0, 0)
        axleCenter.add(object)
        found.push({ object, axleCenter, baseQuaternion: object.quaternion.clone(), front: axleCenter.position.z > 0, roll: 0, axle: new THREE.Vector3(1, 0, 0), rollQ: new THREE.Quaternion() })
      }
    })
    return found
  }, [model])
  useEffect(() => {
    model.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true
        object.receiveShadow = true
      }
    })
  }, [model])
  useFrame((_, delta) => {
    const forwardSpeed = velocity.current.x * Math.sin(heading.current) + velocity.current.z * Math.cos(heading.current)
    for (const wheel of wheels) {
      wheel.roll += forwardSpeed * delta / .31
      wheel.rollQ.setFromAxisAngle(wheel.axle, wheel.roll)
      wheel.axleCenter.rotation.y = wheel.front ? steering.current * .15 : 0
      wheel.object.quaternion.copy(wheel.baseQuaternion).multiply(wheel.rollQ)
    }
  })
  return <group ref={bodyRef}><primitive object={model} /></group>
}

function Hotspot({ stop, onSelect, car }) {
  const [near, setNear] = useState(false)
  const [phase, setPhase] = useState('hidden')
  useFrame(() => {
    if (!car.current) return
    const dx = car.current.position.x - stop.position[0]
    const dz = car.current.position.z - stop.position[2]
    const distance = Math.hypot(dx, dz)
    if (!near && distance < 10) setNear(true)
    else if (near && distance > 15) setNear(false)
  })
  useEffect(() => {
    if (near) {
      setPhase('forming')
      const enterTimer = window.setTimeout(() => setPhase('shown'), 620)
      return () => window.clearTimeout(enterTimer)
    }
    if (phase === 'shown' || phase === 'forming') {
      setPhase('breaking')
      const exitTimer = window.setTimeout(() => setPhase('hidden'), 560)
      return () => window.clearTimeout(exitTimer)
    }
  }, [near])
  return <Html position={stop.position} center distanceFactor={25} zIndexRange={[20, 0]}>
    <div className={`hotspot-wrap is-${phase}`} style={{ '--hotspot': stop.color }}>
      <button className="world-hotspot" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onSelect(stop.id) }} tabIndex={phase === 'shown' ? 0 : -1}>
        <span className="hotspot-kanji">{stop.kanji}</span><span className="hotspot-name">{stop.title}</span><span className="hotspot-open">OPEN ↗</span>
      </button>
      {(phase === 'forming' || phase === 'breaking') && <ParticleCard color={stop.color} title={stop.title} kanji={stop.kanji} entering={phase === 'forming'} />}
    </div>
  </Html>
}

function ParticleCard({ color, title, kanji, entering }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const width = 182
    const height = 70
    const ctx = canvas.getContext('2d')
    canvas.width = width * 2
    canvas.height = height * 2
    ctx.scale(2, 2)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(1, 1, width - 2, height - 2, 12)
    ctx.fill()
    ctx.strokeStyle = '#fff8ed'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = '#fff8ed'
    ctx.textBaseline = 'middle'
    ctx.font = '700 12px sans-serif'
    ctx.fillText(title, 48, 27, 125)
    ctx.font = '12px sans-serif'
    ctx.fillText('OPEN ↗', 48, 48)
    ctx.font = '28px serif'
    ctx.fillText(kanji, 11, 36)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const dots = []
    for (let y = 0; y < canvas.height; y += 8) {
      for (let x = 0; x < canvas.width; x += 8) {
        const index = (y * canvas.width + x) * 4
        if (pixels[index + 3] > 30) dots.push({ x: x / 2, y: y / 2, dx: x / 2 + (Math.random() - .5) * 115, dy: y / 2 + (Math.random() - .5) * 90, color: `rgb(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]})` })
      }
    }
    const start = performance.now()
    let frame
    const render = (now) => {
      const progress = Math.min((now - start) / 560, 1)
      const eased = entering ? 1 - Math.pow(1 - progress, 3) : progress
      ctx.clearRect(0, 0, width, height)
      for (const dot of dots) {
        const spread = entering ? 1 - eased : eased
        ctx.globalAlpha = entering ? eased : 1 - eased
        ctx.fillStyle = dot.color
        ctx.fillRect(dot.x + (dot.dx - dot.x) * spread, dot.y + (dot.dy - dot.y) * spread, 1.7, 1.7)
      }
      ctx.globalAlpha = 1
      if (progress < 1) frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [color, title, kanji, entering])
  return <canvas ref={canvasRef} className="hotspot-particles" aria-hidden="true" />
}

function makeTireMarkGeometry() {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxTireMarkPoints * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage))
  const indices = new Uint16Array((maxTireMarkPoints - 1) * 6)
  for (let index = 0; index < maxTireMarkPoints - 1; index++) {
    const vertex = index * 2
    indices.set([vertex, vertex + 1, vertex + 2, vertex + 1, vertex + 3, vertex + 2], index * 6)
  }
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  geometry.setDrawRange(0, 0)
  return geometry
}

function TireTrails({ car, drifting }) {
  const geometries = useMemo(() => [makeTireMarkGeometry(), makeTireMarkGeometry()], [])
  const points = useRef([[], []])
  const wheelPosition = useMemo(() => new THREE.Vector3(), [])
  const lastSample = useRef(0)
  const wasDrifting = useRef(false)

  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])

  useFrame((state) => {
    if (!car.current) return
    if (!drifting.current) {
      wasDrifting.current = false
      return
    }
    // Each handbrake pull starts a fresh pair of tire marks at the car's
    // current position instead of joining the last drift's cached points.
    if (!wasDrifting.current) {
      wasDrifting.current = true
      points.current.forEach((track) => { track.length = 0 })
      geometries.forEach((geometry) => geometry.setDrawRange(0, 0))
      lastSample.current = -Infinity
    }
    if (state.clock.elapsedTime - lastSample.current < .045) return
    lastSample.current = state.clock.elapsedTime
    for (let side = 0; side < 2; side++) {
      wheelPosition.set(side === 0 ? -.706 : .706, .045, -1.116)
      car.current.localToWorld(wheelPosition)
      const track = points.current[side]
      if (track.length && track[track.length - 1].distanceToSquared(wheelPosition) < .012) continue
      track.push(wheelPosition.clone())
      if (track.length > maxTireMarkPoints) track.shift()

      const geometry = geometries[side]
      const positions = geometry.attributes.position.array
      for (let index = 0; index < track.length; index++) {
        const point = track[index]
        const previous = track[Math.max(0, index - 1)]
        const next = track[Math.min(track.length - 1, index + 1)]
        const dx = next.x - previous.x
        const dz = next.z - previous.z
        const length = Math.hypot(dx, dz) || 1
        const halfWidthX = dz / length * .065
        const halfWidthZ = -dx / length * .065
        const offset = index * 6
        positions[offset] = point.x + halfWidthX
        positions[offset + 1] = point.y
        positions[offset + 2] = point.z + halfWidthZ
        positions[offset + 3] = point.x - halfWidthX
        positions[offset + 4] = point.y
        positions[offset + 5] = point.z - halfWidthZ
      }
      geometry.attributes.position.needsUpdate = true
      geometry.setDrawRange(0, Math.max(0, (track.length - 1) * 6))
    }
  })

  return <group>
    {geometries.map((geometry, index) => <mesh key={index} geometry={geometry} frustumCulled={false} renderOrder={2}>
      <meshBasicMaterial color="#171210" transparent opacity={.76} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>)}
  </group>
}

function Driver({ controls, mobileKeys, onStop, onBoundary, onDriveStart, collisionBoxes, carRef }) {
  const vehicle = useGLTF('/assets/1973-bmw-2002-turbo.glb')
  const localCar = useRef(null)
  const car = carRef || localCar
  const velocity = useRef(new THREE.Vector3())
  const heading = useRef(0)
  const steering = useRef(0)
  const hasStarted = useRef(false)
  const impact = useRef(0)
  const drifting = useRef(false)
  const body = useRef(null)
  const engineAudio = useRef(null)
  const skidAudio = useRef(null)
  const { camera } = useThree()
  const target = useMemo(() => new THREE.Vector3(), [])
  const cameraTarget = useMemo(() => new THREE.Vector3(), [])
  const direction = useMemo(() => new THREE.Vector3(), [])
  const behind = useMemo(() => new THREE.Vector3(), [])
  const cameraLift = useMemo(() => new THREE.Vector3(0, 1.25, 0), [])

  useEffect(() => {
    const skid = new Audio('/assets/drift-skid.mp3')
    skid.loop = true
    skid.volume = 0
    skid.preload = 'auto'
    skidAudio.current = skid
    const startSkidOnGesture = (event) => {
      if (event.code === 'Space' && skid.paused) skid.play().catch(() => {})
    }
    window.addEventListener('keydown', startSkidOnGesture)

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      return () => {
        window.removeEventListener('keydown', startSkidOnGesture)
        skid.pause()
        skidAudio.current = null
      }
    }
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const sub = context.createOscillator()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    oscillator.type = 'sawtooth'
    sub.type = 'sine'
    filter.type = 'lowpass'
    filter.frequency.value = 320
    gain.gain.value = 0
    oscillator.connect(filter)
    sub.connect(filter)
    filter.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    sub.start()
    engineAudio.current = { context, oscillator, sub, filter, gain }
    const resume = () => { if (context.state === 'suspended') context.resume().catch(() => {}) }
    window.addEventListener('keydown', resume)
    window.addEventListener('pointerdown', resume)
    return () => {
      window.removeEventListener('keydown', resume)
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', startSkidOnGesture)
      engineAudio.current = null
      oscillator.stop()
      sub.stop()
      skid.pause()
      skidAudio.current = null
      context.close().catch(() => {})
    }
  }, [])

  useFrame((_, delta) => {
    if (!car.current) return
    const dt = Math.min(delta, .04)
    const pressed = (key) => controls.current.has(key) || mobileKeys.current.has(key)
    const forward = Number(pressed('KeyW') || pressed('ArrowUp')) - Number(pressed('KeyS') || pressed('ArrowDown'))
    // Looking forward along +Z from behind, screen-right maps to world -X.
    const turn = Number(pressed('KeyA') || pressed('ArrowLeft')) - Number(pressed('KeyD') || pressed('ArrowRight'))
    const fast = pressed('ShiftLeft') || pressed('ShiftRight')
    steering.current = THREE.MathUtils.damp(steering.current, turn, 2.25, dt)
    const speedFactor = THREE.MathUtils.clamp(velocity.current.length() / 5, .24, 1)
    const driftingNow = pressed('Space') && Math.abs(steering.current) > .22 && velocity.current.length() > 4.2
    drifting.current = driftingNow
    const skid = skidAudio.current
    if (skid) {
      if (driftingNow && skid.paused) skid.play().catch(() => {})
      const skidVolume = driftingNow ? .4 : 0
      skid.volume = THREE.MathUtils.damp(skid.volume, skidVolume, driftingNow ? 6 : 9, dt)
      if (!pressed('Space') && !driftingNow && skid.volume < .01 && !skid.paused) {
        skid.pause()
        skid.currentTime = 0
      }
    }
    if (Math.abs(steering.current) > .01) heading.current += steering.current * dt * .82 * speedFactor * Math.sign(forward || 1)
    if (forward && !hasStarted.current) {
      hasStarted.current = true
      onDriveStart()
    }
    direction.set(Math.sin(heading.current), 0, Math.cos(heading.current))
    if (forward) velocity.current.addScaledVector(direction, forward * (fast ? 18 : 14) * dt)
    // Let the car build speed quickly under throttle, then coast down smoothly.
    velocity.current.multiplyScalar(Math.exp(-(forward ? .9 : 1.8) * dt))
    const along = velocity.current.dot(direction)
    const lateralX = velocity.current.x - direction.x * along
    const lateralZ = velocity.current.z - direction.z * along
    const grip = Math.exp(-(driftingNow ? .18 : 3.5) * dt)
    velocity.current.x = direction.x * along + lateralX * grip
    velocity.current.z = direction.z * along + lateralZ * grip
    velocity.current.clampLength(0, topSpeed)
    if (engineAudio.current?.context.state === 'running') {
      const { oscillator, sub, filter, gain } = engineAudio.current
      const speed = velocity.current.length()
      const rpm = 46 + speed * 14
      oscillator.frequency.value = rpm
      sub.frequency.value = rpm * .5
      filter.frequency.value = 250 + speed * 72
      const engineVolume = speed > .12 ? Math.min(speed / 8, 1) * .25 : 0
      gain.gain.value += (engineVolume - gain.gain.value) * (1 - Math.exp(-5 * dt))
    }
    target.copy(car.current.position).addScaledVector(velocity.current, dt)
    const insideBox = (position, box) => position.x > box.min.x - carRadius && position.x < box.max.x + carRadius && position.z > box.min.z - carRadius && position.z < box.max.z + carRadius
    const outside = target.x < bounds.minX + carRadius || target.x > bounds.maxX - carRadius || target.z < bounds.minZ + carRadius || target.z > bounds.maxZ - carRadius
    let hit = outside
    // Only block entering a solid. This lets the car recover if a spawn or a model
    // edit ever leaves it slightly overlapping a collider, instead of locking it in.
    if (!hit) for (const box of collisionBoxes.current) {
      if (insideBox(target, box) && !insideBox(car.current.position, box)) {
        hit = true
        break
      }
    }
    if (hit) {
      target.copy(car.current.position)
      velocity.current.multiplyScalar(-.2)
      impact.current = 1
      onBoundary()
    }
    car.current.position.copy(target)
    if (velocity.current.length() > .2) car.current.rotation.y = heading.current
    impact.current = THREE.MathUtils.damp(impact.current, 0, 5.5, dt)
    if (body.current) {
      body.current.rotation.x = -impact.current * .1
      body.current.rotation.z = Math.sin(performance.now() * .045) * impact.current * .055
      body.current.position.y = impact.current * .13
    }

    behind.set(-Math.sin(heading.current) * 11, 7.4, -Math.cos(heading.current) * 11)
    camera.position.lerp(target.copy(car.current.position).add(behind), 1 - Math.exp(-3.2 * dt))
    cameraTarget.copy(car.current.position).add(cameraLift).addScaledVector(direction, 2.2)
    camera.lookAt(cameraTarget)

  })

  return <>
    <group ref={car} position={[-4, 0, -43]}><BMW scene={vehicle.scene} bodyRef={body} steering={steering} velocity={velocity} heading={heading} /></group>
    <TireTrails car={car} drifting={drifting} />
  </>
}

function World({ controls, mobileKeys, onStop, onBoundary, onDriveStart, onReady }) {
  const environment = useGLTF('/assets/japanese-roman-environment.glb')
  const collisionBoxes = useRef([])
  const car = useRef(null)
  useEffect(() => {
    // The source GLB is authored in centimeters and carries a 0.01 root scale.
    // Match its intended world dimensions to the driving controls and props.
    environment.scene.scale.setScalar(100)
    environment.scene.updateMatrixWorld(true)
    collisionBoxes.current = []
    const collidableRoots = []
    const materialVariants = new Map()
    environment.scene.traverse((object) => {
      if (object.isMesh && object.material) {
        const name = object.name.toLowerCase()
        const floor = /ground|floor|pathway|path_way|rock_path/.test(name)
        const architecture = /wall|roof|temple|door|house|archway/.test(name)
        if (floor) object.receiveShadow = true
        if (floor || architecture) {
          const tint = (source) => {
            const key = `${source.uuid}:${floor ? 'sand' : 'red'}`
            if (materialVariants.has(key)) return materialVariants.get(key)
            const material = source.clone()
            if (floor) material.color?.set('#d9c49c')
            else material.color?.lerp(new THREE.Color('#ae423d'), .2)
            materialVariants.set(key, material)
            return material
          }
          object.material = Array.isArray(object.material) ? object.material.map(tint) : tint(object.material)
        }
      }
      // The long Archways group is the raised aqueduct at the island edge.
      if (object.name === 'Archways') object.visible = false
      if (/^(Temple_1|House_\d+|Fence\d+|Rock_Wall\d*)$/i.test(object.name)) collidableRoots.push(object)
      if (/^(Temple_1|House_\d+|Tree_\d+|Fence\d+|Rock_Wall\d*)$/i.test(object.name)) {
        const tree = /^Tree_\d+$/i.test(object.name)
        object.traverse((child) => {
          if (!child.isMesh) return
          const leafNumber = child.name.match(/^Leaves(\d+)/i)?.[1]
          child.castShadow = !tree || /trunk/i.test(child.name) || (leafNumber && Number(leafNumber) % 5 === 0)
          child.receiveShadow = true
        })
      }
    })
    for (const obstacle of collidableRoots) {
      // A box for an entire house/fence group covers yards and open doorways.
      // Build compact colliders from its actual visible meshes instead.
      obstacle.traverse((part) => {
        if (!part.isMesh || !part.geometry) return
        const box = new THREE.Box3().setFromObject(part)
        const size = box.getSize(new THREE.Vector3())
        if (box.max.y > .18 && size.x > .12 && size.z > .12 && size.x < 18 && size.z < 18 && size.y < 24) collisionBoxes.current.push(box)
      })
    }
    for (const [x, z] of [[-9, -39], [9, -39], [-9, -22], [9, -22], [-12, 3], [12, 3], [-12, 28], [12, 28]]) {
      collisionBoxes.current.push(new THREE.Box3(new THREE.Vector3(x - .72, 0, z - .72), new THREE.Vector3(x + .72, 3, z + .72)))
    }
    for (const x of [-6.4, -1.6]) collisionBoxes.current.push(new THREE.Box3(new THREE.Vector3(x - .25, 0, -48.5), new THREE.Vector3(x + .25, 4.5, -47.5)))
    // Stray end road modules extend beyond the island and read as raised bridges.
    ;['Path_Way161', 'Path_Way162', 'Path_Way163', 'Path_Way164', 'Path_Way165', 'Path_Way166', 'Path_Way167'].forEach((name) => {
      const extension = environment.scene.getObjectByName(name)
      if (extension) extension.visible = false
    })
    onReady(true)
  }, [environment.scene, onReady])
  const wallColor = '#d9c49c'
  return <>
    <color attach="background" args={['#b85b4c']} />
    <fog attach="fog" args={['#c06a55', 105, 205]} />
    <ambientLight intensity={.58} color="#f5c4a0" />
    <hemisphereLight args={['#f4b49d', '#44352e', .72]} />
    <directionalLight position={[38, 54, 27]} intensity={3.2} color="#ffe2b8" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-camera-near={1} shadow-camera-far={125} shadow-bias={-0.00018} shadow-normalBias={0.025} />
    <primitive object={environment.scene} />
    <Clouds />
    <group>
      <mesh position={[(bounds.minX - 8) / 2, perimeterHeight / 2, bounds.minZ]} castShadow><boxGeometry args={[-8 - bounds.minX, perimeterHeight, 1.4]} /><meshStandardMaterial color={wallColor} roughness={1} /></mesh>
      <mesh position={[14, perimeterHeight / 2, bounds.minZ]} castShadow><boxGeometry args={[bounds.maxX, perimeterHeight, 1.4]} /><meshStandardMaterial color={wallColor} roughness={1} /></mesh>
      <mesh position={[(bounds.minX + bounds.maxX) / 2, perimeterHeight / 2, bounds.maxZ]} castShadow><boxGeometry args={[bounds.maxX - bounds.minX + 1.2, perimeterHeight, 1.4]} /><meshStandardMaterial color={wallColor} roughness={1} /></mesh>
      <mesh position={[bounds.minX, perimeterHeight / 2, (bounds.minZ + bounds.maxZ) / 2]} castShadow><boxGeometry args={[1.4, perimeterHeight, bounds.maxZ - bounds.minZ + 1.2]} /><meshStandardMaterial color={wallColor} roughness={1} /></mesh>
      <mesh position={[bounds.maxX, perimeterHeight / 2, (bounds.minZ + bounds.maxZ) / 2]} castShadow><boxGeometry args={[1.4, perimeterHeight, bounds.maxZ - bounds.minZ + 1.2]} /><meshStandardMaterial color={wallColor} roughness={1} /></mesh>
    </group>
    <Torii position={[-4, 0, -48]} />
    {[[-9, 0, -39], [9, 0, -39], [-9, 0, -22], [9, 0, -22], [-12, 0, 3], [12, 0, 3], [-12, 0, 28], [12, 0, 28]].map((p, i) => <Lantern key={i} position={p} />)}
    <Driver controls={controls} mobileKeys={mobileKeys} onStop={onStop} onBoundary={onBoundary} onDriveStart={onDriveStart} collisionBoxes={collisionBoxes} carRef={car} />
    {stops.map((stop) => <Hotspot key={stop.id} stop={stop} car={car} onSelect={(id) => onStop(id, false)} />)}
  </>
}

export default function Scene({ controls, mobileKeys, onStop, onBoundary, onDriveStart, onReady }) {
  return <Canvas shadows={{ type: THREE.PCFSoftShadowMap }} dpr={[1, 1]} camera={{ position: [0, 7, -54], fov: 54, near: .1, far: 240 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
    <Suspense fallback={null}><World controls={controls} mobileKeys={mobileKeys} onStop={onStop} onBoundary={onBoundary} onDriveStart={onDriveStart} onReady={onReady} /></Suspense>
  </Canvas>
}

useGLTF.preload('/assets/japanese-roman-environment.glb')
useGLTF.preload('/assets/1973-bmw-2002-turbo.glb')
