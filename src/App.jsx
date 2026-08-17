import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Github, Linkedin, Mail, ArrowUpRight, Download, Menu, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
const KatanaScene = lazy(() => import('./three/Scene'))

const links = [
  { label: 'GitHub', href: 'https://github.com/Swastik1901', icon: Github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/swastik-kumar19/', icon: Linkedin },
  { label: 'Email', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=vardaan1901%40gmail.com&su=Portfolio%20enquiry', icon: Mail },
]

function EnsoDivider() {
  return <div className="enso" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M78 21C62 4 31 9 19 31C4 57 22 86 49 86C76 86 91 61 82 38C77 26 66 17 54 14" /></svg></div>
}

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (motion) return
    const ctx = gsap.context(() => gsap.fromTo(ref.current, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .85, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 87%', once: true } }), ref)
    return () => ctx.revert()
  }, [])
  return <div ref={ref} className={className}>{children}</div>
}

function Header() {
  const [open, setOpen] = useState(false)
  return <header className="nav"><a className="monogram" href="#top" aria-label="Back to top">SK<span>・</span></a><button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button><nav className={open ? 'open' : ''}>{['About', 'Disciplines', 'Works', 'Contact'].map((item) => <a key={item} onClick={() => setOpen(false)} href={`#${item.toLowerCase()}`}>{item}</a>)}</nav></header>
}

function Hero() {
  return <section className="hero" id="top"><div className="kanji" aria-hidden="true">道</div><div className="hero-copy"><p className="eyebrow">Full-stack developer · AI/ML student</p><h1>Swastik<br />Kumar</h1><p className="hero-lede">Building at the intersection of privacy, networking, and web technologies.</p><div className="hero-links">{links.map(({ label, href, icon: Icon }) => <a key={label} href={href} target="_blank" rel="noreferrer"><Icon size={16} />{label}</a>)}</div></div><div className="scene-wrap"><Suspense fallback={<div className="blade-fallback" aria-hidden="true" />}><KatanaScene /></Suspense></div><div className="scroll-cue"><span /> Scroll to draw</div></section>
}

function About() { return <section id="about" className="section about"><EnsoDivider /><Reveal className="section-grid"><div><p className="eyebrow">01 · The path</p><h2>Craft with<br /><em>intention.</em></h2></div><div className="about-copy"><p>I'm a B.Tech student in Artificial Intelligence &amp; Machine Learning, based in Patna, India, focused on systems that put control of personal data back in the user's hands.</p><p>Most of my work sits where networking, privacy engineering, and web development overlap.</p><a className="text-link" href="/assets/swastik-kumar-resume.pdf" target="_blank"><Download size={16} /> View résumé</a></div><figure className="portrait-scroll"><img src="/assets/swastik-portrait.png" alt="Illustrated portrait of Swastik Kumar" /><figcaption>स्वस्तिक कुमार · 2026</figcaption></figure></Reveal></section> }

function Skills() { const skills = ['HTML / CSS', 'JavaScript', 'Three.js', 'Node.js', 'Express.js', 'MongoDB', 'Python', 'Blender']; return <section id="disciplines" className="section"><EnsoDivider /><Reveal><p className="eyebrow">02 · Disciplines</p><h2>A studied<br /><em>practice.</em></h2><ol className="skills">{skills.map((s, i) => <li key={s}><span>0{i + 1}</span>{s}</li>)}</ol></Reveal></section> }

function Projects() { return <section id="works" className="section works"><EnsoDivider /><Reveal><p className="eyebrow">03 · Works</p><h2>Blades,<br /><em>drawn.</em></h2><article className="project live"><div className="project-top"><span className="status">抜刀 · Drawn</span><a href="https://github.com/Swastik1901/sentin-al" target="_blank" rel="noreferrer" aria-label="Open Sentin-AL GitHub repository"><ArrowUpRight /></a></div><h3>Sentin-AL</h3><p className="project-subtitle">Privacy-Enforcing Proxy Platform</p><ul><li>Built a privacy-first MITM proxy platform with a custom Data Lease Negotiation Protocol for user data.</li><li>Engineered real-time data poisoning with synthetic locations, fingerprints, and user agents when websites decline a lease.</li><li>Designed per-domain pricing across 20+ sites, a live transaction dashboard, and a digital wallet.</li></ul><p className="tech">Node.js · Express · MongoDB · Socket.io · http-mitm-proxy · node-forge</p></article><div className="sheathed-grid">{[1, 2].map((item) => <article key={item} className="sheath"><div className="sheath-blade" /><p>鞘 · not yet drawn</p><span>Future work 0{item}</span></article>)}</div></Reveal></section> }

function Contact() { const [revealed, setRevealed] = useState(false); return <section id="contact" className="section contact"><EnsoDivider /><Reveal><p className="eyebrow">04 · Correspondence</p><h2>Leave your<br /><em>mark.</em></h2><div className="contact-action"><button className={`seal ${revealed ? 'stamped' : ''}`} onClick={() => setRevealed(true)} aria-expanded={revealed}><span>連絡</span><small>contact</small></button><div className={`contact-links ${revealed ? 'show' : ''}`}>{links.map(({ label, href, icon: Icon }) => <a key={label} href={href} target="_blank" rel="noreferrer"><Icon size={18} />{label === 'Email' ? 'vardaan1901@gmail.com' : label}</a>)}</div></div></Reveal><footer>© {new Date().getFullYear()} Swastik Kumar <span>Patna, India</span></footer></section> }

export default function App() { return <><Header /><main><Hero /><About /><Skills /><Projects /><Contact /></main></> }
