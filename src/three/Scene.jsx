import { Canvas, useFrame } from '@react-three/fiber'
import { Center, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
function Katana() { const group = useRef(); const gltf = useGLTF('/assets/katana.glb'); const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; useFrame((state) => { if (!reduced && group.current) { group.current.rotation.y = Math.sin(state.clock.elapsedTime * .25) * .12; group.current.position.y = Math.sin(state.clock.elapsedTime * .55) * .06 } }); useEffect(() => { if (reduced || !group.current) return; const ctx = gsap.context(() => gsap.fromTo(group.current.rotation, { z: -.35, x: .28 }, { z: .08, x: -.08, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: 1 } })); return () => ctx.revert() }, [reduced]); return <group ref={group} rotation={[0, 0, -.15]}><Center><primitive object={gltf.scene} scale={1.25} /></Center></group> }
function SceneContent() { return <><ambientLight intensity={.4} /><directionalLight position={[4, 4, 5]} intensity={2.4} color="#F7F3EA" /><pointLight position={[-4, -2, 3]} intensity={20} color="#C81E3A" distance={7} /><Suspense fallback={null}><Katana /></Suspense></> }
export default function KatanaScene() { return <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 6], fov: 35 }} gl={{ antialias: true, powerPreference: 'high-performance' }} fallback={<div className="blade-fallback" />}><SceneContent /></Canvas> }
useGLTF.preload('/assets/katana.glb')
