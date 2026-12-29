import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Github, Linkedin, Mail, X } from 'lucide-react'
import './loading.css'

const Scene = lazy(() => import('./three/Scene'))

const sections = {
  about: {
    eyebrow: '01 · The driver', title: 'Swastik Kumar',
    text: 'Full-stack developer pursuing a B.Tech in Artificial Intelligence & Machine Learning at Heritage Institute of Technology. I build at the intersection of privacy, networking, and web technologies.',
    detail: 'Based in Patna, India · 2024–present',
  },
  skills: {
    eyebrow: '02 · The workshop', title: 'Tools of the trade',
    text: 'JavaScript, React, Three.js, Node.js, Express, MongoDB, Python, MATLAB, and Blender.',
    detail: 'Web · AI/ML · Computer vision · 3D',
  },
  retina: {
    eyebrow: '03 · Featured project', title: 'RetinaVision AI',
    text: 'An AI-assisted diabetic retinopathy screening workflow for rural Primary Health Centres. It combines a five-class severity classifier, explainability heatmaps, and specialist referral support.',
    detail: '95.08% sensitivity and 100% specificity for referable DR on the validation split · MATLAB · React · Node.js · MongoDB',
    image: '/assets/retinavision-preview.png',
    href: 'https://github.com/Swastik1901/RetinaVisionAI',
  },
  sentinal: {
    eyebrow: '04 · Featured project', title: 'Sentin-AL',
    text: 'A privacy-first proxy platform that negotiates a data lease with websites before sharing user data, and can substitute synthetic data when a lease is declined.',
    detail: 'Custom Data Lease Negotiation Protocol · Per-domain pricing · Live transaction dashboard',
    href: 'https://github.com/Swastik1901/sentin-al',
  },
  journey: {
    eyebrow: '05 · Beyond the road', title: 'Community & making',
    text: 'Smart Bengal Hackathon 2025 finalist and team lead; Hack ’N’ Solve finalist; contributor to GirlScript Summer of Code and ECSoC; member of GDG on Campus at Heritage Institute of Technology.',
    detail: 'Open source · Hackathons · Google Developer Groups',
  },
  contact: {
    eyebrow: '06 · The destination', title: 'Let’s connect',
    text: 'Have a project, idea, or opportunity in privacy engineering, AI/ML, or interactive web experiences? Reach out.',
    detail: 'vardaan1901@gmail.com',
  },
}

const links = [
  { label: 'GitHub', href: 'https://github.com/Swastik1901', Icon: Github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/swastik-kumar19/', Icon: Linkedin },
  { label: 'Email', href: 'mailto:vardaan1901@gmail.com', Icon: Mail },
]

function Popup({ section, onClose }) {
  const item = sections[section]
  if (!item) return null
  return <div className="popup-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <article className="info-panel" role="dialog" aria-modal="true" aria-labelledby="popup-title">
      <button className="close-panel" onClick={onClose} aria-label="Close information panel"><X size={19} /></button>
      <p className="panel-eyebrow">{item.eyebrow}</p>
      <h2 id="popup-title">{item.title}</h2>
      {item.image && <img className="project-preview" src={item.image} alt="RetinaVision AI screening platform interface" />}
      <p className="panel-copy">{item.text}</p>
      <p className="panel-detail">{item.detail}</p>
      {item.href && <a className="panel-link" href={item.href} target="_blank" rel="noreferrer">View project <ArrowUpRight size={16} /></a>}
      {section === 'contact' && <div className="panel-socials">{links.map(({ label, href, Icon }) => <a key={label} href={href} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer"><Icon size={17} />{label}</a>)}</div>}
    </article>
  </div>
}

function DriveButton({ label, keyName, mobileKeys, children }) {
  return <button className="drive-button" aria-label={label} onContextMenu={(event) => event.preventDefault()} onPointerDown={(event) => { event.preventDefault(); mobileKeys.current.add(keyName); event.currentTarget.setPointerCapture(event.pointerId) }} onPointerUp={() => mobileKeys.current.delete(keyName)} onPointerCancel={() => mobileKeys.current.delete(keyName)} onLostPointerCapture={() => mobileKeys.current.delete(keyName)}>{children}</button>
}

function BackgroundMusic() {
  const audioRef = useRef(null)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.3
    let unlocked = false
    const unlock = () => {
      if (unlocked) return
      audio.play().then(() => {
        unlocked = true
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }).catch(() => {})
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    unlock()
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])
  return <audio ref={audioRef} src="/assets/japanese-piano.mp3" loop preload="auto" />
}

function WorldLoading({ exiting = false }) {
  return <div className={`world-loading${exiting ? ' is-exiting' : ''}`} role="status" aria-live="polite">
    <div className="loading-content">
      <span className="loading-seal">道</span>
      <p className="loading-japanese">旅のはじまり</p>
      <p className="loading-caption">Preparing the island</p>
      <span className="loading-rule" aria-hidden="true"><i /></span>
    </div>
  </div>
}

function ParticleDisintegration({ active, titleRef, subtitleRef }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    const title = titleRef.current
    const subtitle = subtitleRef.current
    if (!canvas || !title || !subtitle) return
    const context = canvas.getContext('2d')
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(window.innerWidth * ratio)
    canvas.height = Math.round(window.innerHeight * ratio)
    canvas.style.width = `${window.innerWidth}px`
    canvas.style.height = `${window.innerHeight}px`
    context.scale(ratio, ratio)
    const particles = []
    const collect = (element, lines) => {
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      const sampler = document.createElement('canvas')
      sampler.width = Math.ceil(box.width + 24)
      sampler.height = Math.ceil(box.height + 20)
      const pen = sampler.getContext('2d', { willReadFrequently: true })
      pen.font = style.font
      pen.textBaseline = 'top'
      pen.fillStyle = style.color
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.08
      lines.forEach((line, index) => pen.fillText(line, 3, index * lineHeight + 2))
      const pixels = pen.getImageData(0, 0, sampler.width, sampler.height).data
      for (let y = 0; y < sampler.height; y += 4) {
        for (let x = 0; x < sampler.width; x += 4) {
          const alpha = pixels[(y * sampler.width + x) * 4 + 3]
          if (alpha > 80 && Math.random() > .12) {
            const startX = box.left + x - 3
            const startY = box.top + y - 2
            particles.push({ x: startX, y: startY, originX: startX, originY: startY, vx: (Math.random() - .25) * 150, vy: (Math.random() - .75) * 135, size: 1.2 + Math.random() * 1.8, alpha: .72 + Math.random() * .28 })
          }
        }
      }
    }
    collect(title, ['Find your', 'own way.'])
    collect(subtitle, [subtitle.textContent])
    let frame = 0
    let last = performance.now()
    let elapsed = 0
    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, .04)
      last = now
      elapsed += dt
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const particle of particles) {
        particle.x += particle.vx * dt
        particle.y += particle.vy * dt
        particle.vy += 72 * dt
        particle.vx *= Math.exp(-.35 * dt)
        const fade = Math.max(0, 1 - Math.max(0, elapsed - .42) / 1.35)
        context.globalAlpha = particle.alpha * fade
        context.fillStyle = '#22302f'
        context.fillRect(particle.x, particle.y, particle.size, particle.size)
      }
      context.globalAlpha = 1
      if (elapsed < 1.8) frame = requestAnimationFrame(draw)
      else context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [active, titleRef, subtitleRef])
  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
}

export default function App() {
  const [active, setActive] = useState(null)
  const [boundaryHint, setBoundaryHint] = useState(false)
  const [driveStarted, setDriveStarted] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [loadingPhase, setLoadingPhase] = useState('visible')
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const controls = useRef(new Set())
  const mobileKeys = useRef(new Set())
  const loadingStarted = useRef(performance.now())

  useEffect(() => {
    const down = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault()
      controls.current.add(event.code)
    }
    const up = (event) => controls.current.delete(event.code)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  useEffect(() => {
    if (!boundaryHint) return
    const timeout = window.setTimeout(() => setBoundaryHint(false), 1250)
    return () => window.clearTimeout(timeout)
  }, [boundaryHint])

  useEffect(() => {
    if (!sceneReady) return
    const remaining = Math.max(0, 1450 - (performance.now() - loadingStarted.current))
    let finishTimer
    const exitTimer = window.setTimeout(() => {
      setLoadingPhase('exiting')
      finishTimer = window.setTimeout(() => setLoadingPhase('hidden'), 580)
    }, remaining)
    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(finishTimer)
    }
  }, [sceneReady])

  return <main className="drive-world">
    <Suspense fallback={null}>
      <Scene controls={controls} mobileKeys={mobileKeys} onReady={setSceneReady} onStop={(id) => setActive(id)} onBoundary={() => setBoundaryHint(true)} onDriveStart={() => setDriveStarted(true)} />
    </Suspense>
    {loadingPhase !== 'hidden' && <WorldLoading exiting={loadingPhase === 'exiting'} />}
    <BackgroundMusic />
    <header className="world-header">
      <a className="world-brand" href="#top" onClick={(event) => event.preventDefault()}><small>THE ISLAND JOURNEY</small></a>
      <div className="world-links">{links.map(({ label, href, Icon }) => <a key={label} href={href} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer" aria-label={label}><Icon size={17} /></a>)}</div>
    </header>
    <div className={`world-title${driveStarted ? ' has-disintegrated' : ''}`}><span>ようこそ · WELCOME</span><h1 ref={titleRef}>Find your<br />own way.</h1><p ref={subtitleRef}>Drive through my work, one stop at a time.</p></div>
    <ParticleDisintegration active={driveStarted} titleRef={titleRef} subtitleRef={subtitleRef} />
    <div className="world-hint"><span className="hint-key">W</span><span className="hint-key">A</span><span className="hint-key">S</span><span className="hint-key">D</span><span>to drive</span><b>·</b><span>click a sign to explore</span><b className="drift-separator">·</b><span className="drift-hint">SPACE + steer to drift</span></div>
    {boundaryHint && <div className="boundary-hint">Something is in the way. Turn to find another path.</div>}
    <div className="mobile-controls" aria-label="Driving controls">
      <DriveButton label="Turn left" keyName="ArrowLeft" mobileKeys={mobileKeys}>‹</DriveButton>
      <div className="mobile-vertical"><DriveButton label="Drive forward" keyName="ArrowUp" mobileKeys={mobileKeys}>↑</DriveButton><DriveButton label="Drive backward" keyName="ArrowDown" mobileKeys={mobileKeys}>↓</DriveButton></div>
      <DriveButton label="Turn right" keyName="ArrowRight" mobileKeys={mobileKeys}>›</DriveButton>
    </div>
    <button className="menu-open" onClick={() => setActive('about')}>About this journey <ArrowUpRight size={15} /></button>
    {active && <Popup section={active} onClose={() => setActive(null)} />}
  </main>
}
