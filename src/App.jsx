import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const paths = [
  {
    id: 'operations',
    number: '01',
    title: 'Too much work is still manual.',
    detail: 'Find the expensive friction. Automate the work around it.',
    recommendation: 'Map the workflow. Build the automation. Measure the hours back.',
    offer: 'Custom software',
  },
  {
    id: 'experience',
    number: '02',
    title: 'Our digital experience is falling behind.',
    detail: 'Turn a slow, unclear journey into one customers trust and act on.',
    recommendation: 'Find the drop-off. Rebuild the experience around conversion.',
    offer: 'Digital product',
  },
  {
    id: 'ai',
    number: '03',
    title: 'We want AI to make a real difference.',
    detail: 'Help your team get more from AI without adding another platform.',
    recommendation: 'Give your team practical AI skills in the tools they already use.',
    offer: 'Velocity by Totem',
  },
]

function ArrowUpRight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function AnimatedWord({ children, delay = 0 }) {
  const reducedMotion = useReducedMotion()

  return (
    <span className="hero-word" aria-hidden="true">
      {Array.from(children).map((character, index) => (
        <motion.span
          key={`${character}-${index}`}
          initial={reducedMotion ? false : { y: '110%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.72, ease: [0.22, 1, 0.36, 1], delay: delay + index * 0.025 }}
        >
          {character}
        </motion.span>
      ))}
    </span>
  )
}

function App() {
  const [selectedPath, setSelectedPath] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const progressRef = useRef(null)
  const chartLineRef = useRef(null)
  const cursorRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const selected = paths.find((path) => path.id === selectedPath)

  useEffect(() => {
    const progressBar = progressRef.current
    const progressTrigger = progressBar && ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: () => ScrollTrigger.maxScroll(window) || 1,
       onUpdate: (self) => gsap.set(progressBar, { scaleX: self.progress }),
    })

    const chartLine = chartLineRef.current
    let chartTween
    if (chartLine) {
      const length = chartLine.getTotalLength()
      gsap.set(chartLine, { strokeDasharray: length, strokeDashoffset: reducedMotion ? 0 : length })
      if (!reducedMotion) {
        chartTween = gsap.to(chartLine, {
          strokeDashoffset: 0,
          duration: 1.8,
          delay: 0.85,
          ease: 'power2.out',
        })
      }
    }

    return () => {
      progressTrigger?.kill()
      chartTween?.kill()
    }
  }, [reducedMotion])

  useEffect(() => {
    const cursor = cursorRef.current
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!cursor || !finePointer || prefersReducedMotion) return undefined

    gsap.set(cursor, { xPercent: -50, yPercent: -50 })
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.32, ease: 'power3.out' })
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.32, ease: 'power3.out' })
    const onMove = (event) => {
      cursor.classList.add('is-visible')
      moveX(event.clientX)
      moveY(event.clientY)
    }
    const onTargetChange = (event) => {
      const target = event.target instanceof Element ? event.target.closest('a, button, input, textarea') : null
      cursor.classList.toggle('is-active', Boolean(target))
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onTargetChange)
    document.addEventListener('pointerout', onTargetChange)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onTargetChange)
      document.removeEventListener('pointerout', onTargetChange)
      gsap.killTweensOf(cursor)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const links = gsap.utils.toArray('.magnetic-link')
    const cleanups = links.map((element) => {
      const moveX = gsap.quickTo(element, 'x', { duration: 0.42, ease: 'power3.out' })
      const moveY = gsap.quickTo(element, 'y', { duration: 0.42, ease: 'power3.out' })
      const onMove = (event) => {
        const bounds = element.getBoundingClientRect()
        moveX((event.clientX - bounds.left - bounds.width / 2) * 0.14)
        moveY((event.clientY - bounds.top - bounds.height / 2) * 0.18)
      }
      const onLeave = () => {
        moveX(0)
        moveY(0)
      }
      element.addEventListener('pointermove', onMove)
      element.addEventListener('pointerleave', onLeave)
      return () => {
        element.removeEventListener('pointermove', onMove)
        element.removeEventListener('pointerleave', onLeave)
        gsap.killTweensOf(element)
      }
    })

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main>
      <header className="site-header">
        <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
        <a className="wordmark" href="#top" aria-label="Totem Tech home">
          <span className="wordmark-mark" aria-hidden="true">T</span>
          <span className="wordmark-name">totem<span>tech</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#work">What we do</a>
          <a href="#velocity">Velocity</a>
          <a href="#about">About</a>
        </nav>
        <a className="header-cta magnetic-link" href="#contact">
          Let&apos;s talk <ArrowUpRight />
        </a>
        <button
          className={`nav-toggle ${mobileMenuOpen ? 'is-open' : ''}`}
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span /><span />
        </button>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              className="mobile-menu"
              id="mobile-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, clipPath: 'inset(0 0 100% 0)' }}
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
              exit={{ opacity: 0, y: -6, clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <a href="#work" onClick={() => setMobileMenuOpen(false)}>What we do <ArrowUpRight /></a>
              <a href="#velocity" onClick={() => setMobileMenuOpen(false)}>Velocity <ArrowUpRight /></a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About <ArrowUpRight /></a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Let&apos;s talk <ArrowUpRight /></a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.p
            className="eyebrow hero-eyebrow"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
          >
            <span className="status-dot" /> INDEPENDENT SOFTWARE LAB · MUMBAI, INDIA
          </motion.p>
          <h1 className="hero-title" aria-label="Make software move your business.">
            <span className="title-line"><AnimatedWord delay={0.28}>Make</AnimatedWord> <AnimatedWord delay={0.37}>software</AnimatedWord></span>
            <br />
            <span className="title-line"><AnimatedWord delay={0.55}>move</AnimatedWord> <AnimatedWord delay={0.64}>your</AnimatedWord> <em><AnimatedWord delay={0.73}>business.</AnimatedWord></em></span>
          </h1>
          <p className="hero-intro">
            We find what&apos;s slowing you down, then build the software to move you forward.
            No theatre. Just useful work, shipped at speed.
          </p>
          <div className="hero-actions">
            <a className="button button-lime magnetic-link" href="#fit">Find your next move <ArrowUpRight /></a>
            <a className="text-link" href="#work">Explore what we do <span>↓</span></a>
          </div>
          <div className="hero-note">
            <span className="note-line" />
            <span>Ruthless speed to results.<br />Sustained value beyond the first win.</span>
          </div>
        </motion.div>

        <motion.div
          className="hero-visual"
          aria-label="Illustration of a business performance dashboard"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="visual-caption"><span>THE OUTCOME</span><span>NOT THE OUTPUT</span></div>
          <div className="dashboard-card">
            <div className="dashboard-top">
              <span className="dashboard-label"><span className="status-dot" /> OPERATIONS PULSE</span>
              <span className="dashboard-period">SAMPLE DATA</span>
            </div>
            <div className="dashboard-metric">
              <div><span className="metric-label">TIME RETURNED TO TEAM</span><strong>1,284<span> hrs</span></strong></div>
              <span className="metric-change">↗ 28.4%</span>
            </div>
            <div className="chart" aria-hidden="true">
              <div className="chart-guides"><span /><span /><span /></div>
              <svg viewBox="0 0 440 118" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#b9f85c" stopOpacity=".25" />
                    <stop offset="100%" stopColor="#b9f85c" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 98 C30 92 42 100 66 78 S105 88 130 62 S168 72 197 51 S233 68 257 44 S300 52 324 29 S362 50 384 20 S415 26 440 8 V118 H0Z" fill="url(#area-fill)" />
                <path ref={chartLineRef} d="M0 98 C30 92 42 100 66 78 S105 88 130 62 S168 72 197 51 S233 68 257 44 S300 52 324 29 S362 50 384 20 S415 26 440 8" fill="none" stroke="#b9f85c" strokeWidth="2.5" />
                <circle cx="384" cy="20" r="4" fill="#b9f85c" />
              </svg>
              <div className="chart-labels"><span>JAN 01</span><span>JAN 30</span><span>FEB 28</span><span>MAR 30</span></div>
            </div>
            <div className="dashboard-bottom">
              <span><i className="legend-dot" /> AUTOMATION IMPACT</span>
              <span>ILLUSTRATIVE VIEW</span>
            </div>
          </div>
          <div className="float-card">
            <span className="float-icon">↗</span>
            <div><span>LESS BUSYWORK</span><strong>More momentum.</strong></div>
          </div>
          <span className="visual-index">T / 01</span>
        </motion.div>
        <div className="hero-footer"><span>DESIGNED FOR WHAT&apos;S NEXT</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <motion.section
        className="proof-strip"
        aria-label="Totem impact"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <p>PRODUCT THINKING.<br /><span>BUSINESS OUTCOMES.</span></p>
        <div className="proof-stat"><strong>~200k</strong><span>game downloads<br />before the pivot</span></div>
        <div className="proof-stat"><strong>~10k</strong><span>people using<br />Velocity</span></div>
        <div className="proof-stat"><strong>32</strong><span>companies putting<br />AI to work</span></div>
        <span className="proof-footnote">* Totem-reported figures</span>
      </motion.section>

      <motion.section
        className="work-section section-pad"
        id="work"
        initial={{ opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="section-heading">
          <p className="eyebrow eyebrow-dark">01 / WHAT WE DO</p>
          <h2>One team. Two ways<br />to make progress.</h2>
          <p className="section-intro">We work across industries and business models. The common denominator: a problem worth solving.</p>
        </div>
        <div className="offer-grid">
          <motion.article
            className="offer-card offer-service"
            initial={{ opacity: 0, y: 30, rotate: -1 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5, transition: { duration: 0.25 } }}
          >
            <div className="card-kicker"><span>01</span><span>FOR TEAMS WITH A BOTTLENECK</span></div>
            <div className="offer-illustration service-illustration" aria-hidden="true">
              <div className="flow-node node-source">MANUAL<br />PROCESS</div>
              <div className="flow-line"><span /><span /><span /></div>
              <div className="flow-node node-target">BETTER<br />SYSTEM</div>
              <div className="flow-result">TIME BACK <b>↗</b></div>
            </div>
            <h3>Custom software.<br /><em>Real-world results.</em></h3>
            <p>Automations, high-converting websites and apps that remove friction from the way your business works.</p>
            <a className="card-link" href="#fit" onClick={() => setSelectedPath('operations')}>Explore the service side <ArrowUpRight /></a>
          </motion.article>
          <motion.article
            className="offer-card offer-saas"
            id="velocity"
            initial={{ opacity: 0, y: 30, rotate: 1 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5, transition: { duration: 0.25 } }}
          >
            <div className="card-kicker"><span>02</span><span>FOR TEAMS READY FOR AI</span></div>
            <div className="offer-illustration velocity-illustration" aria-hidden="true">
              <span className="velocity-orb orb-a">V</span>
              <span className="velocity-orb orb-b">↗</span>
              <span className="velocity-orb orb-c">✳</span>
              <div className="velocity-ring ring-a" /><div className="velocity-ring ring-b" />
              <span className="velocity-caption">AI THAT FITS YOUR FLOW</span>
            </div>
            <h3>Meet Velocity.<br /><em>AI that meets you there.</em></h3>
            <p>Practical AI enablement that helps people work smarter inside the tools they already know.</p>
            <a className="card-link" href="#fit" onClick={() => setSelectedPath('ai')}>Discover Velocity <ArrowUpRight /></a>
          </motion.article>
        </div>
      </motion.section>

      <motion.section
        className="fit-section"
        id="fit"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.7 }}
      >
        <motion.div
          className="fit-heading"
          initial={{ opacity: 0, x: -22 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">02 / START WITH THE PROBLEM</p>
          <h2>What needs to<br />move for you?</h2>
          <p>Choose what feels closest. We&apos;ll point you toward a useful first conversation.</p>
        </motion.div>
        <motion.div
          className="fit-picker"
          initial={{ opacity: 0, x: 22 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="path-list" role="group" aria-label="Choose your business challenge">
            {paths.map((path) => (
              <button
                className={`path-option ${selectedPath === path.id ? 'is-selected' : ''}`}
                key={path.id}
                type="button"
                aria-pressed={selectedPath === path.id}
                onClick={() => setSelectedPath(path.id)}
              >
                <span className="path-number">{path.number}</span>
                <span className="path-copy"><strong>{path.title}</strong><small>{path.detail}</small></span>
                <span className="path-arrow"><ArrowUpRight /></span>
              </button>
            ))}
          </div>
          <div className={`recommendation ${selected ? 'has-selection' : ''}`} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedPath || 'default'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <span className="recommendation-label">{selected ? 'A GOOD PLACE TO START' : 'YOUR FIRST STEP'}</span>
                <span className="recommendation-offer">{selected ? selected.offer : 'Start with the problem.'}</span>
                <p>{selected ? selected.recommendation : 'Tell us what feels stuck. We’ll help you find the highest-value next move.'}</p>
                <a href="#contact" className="recommendation-link">Continue the conversation <ArrowUpRight /></a>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.section>

      <section className="about-section section-pad" id="about">
        <motion.div
          className="about-stamp"
          aria-hidden="true"
          initial={{ opacity: 0, rotate: -18, scale: 0.88 }}
          whileInView={{ opacity: 1, rotate: -8, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        ><span>SMALL TEAM</span><b>BIG<br />LEVERAGE</b><span>MUMBAI · EVERYWHERE</span></motion.div>
        <motion.div
          className="about-copy"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow eyebrow-dark">03 / A LITTLE ABOUT US</p>
          <h2>We started in games.<br />We stayed for the <em>impact.</em></h2>
          <p>Totem began by building games and interactive experiences for some of the world&apos;s top publishers. That product mindset now goes into software that earns its keep.</p>
          <p>We&apos;re a tight team, close to the people we build for. We ask good questions, make considered calls and own the outcome all the way through.</p>
          <a href="#contact" className="about-link">A problem worth solving? <span>Let&apos;s talk <ArrowUpRight /></span></a>
        </motion.div>
      </section>

      <section className="contact-section" id="contact">
        <motion.div
          className="contact-copy"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">04 / YOUR NEXT MOVE</p>
          <h2>Good work starts<br />with a <em>good question.</em></h2>
          <p>Tell us what you&apos;re trying to change. We&apos;ll get back to you with a human response and a useful next step.</p>
          <a className="contact-email" href="mailto:aakashpuri@toteminteractive.in">aakashpuri@toteminteractive.in <ArrowUpRight /></a>
        </motion.div>
        <motion.div
          className="contact-form-wrap"
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="success"
              className="form-success"
              role="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <span className="success-check">✓</span>
              <p className="eyebrow">MESSAGE READY</p>
              <h3>Thanks for starting<br />the conversation.</h3>
              <p>This prototype doesn&apos;t send or store your details. In a live build, this is where we&apos;d confirm your message and follow up.</p>
              <button className="reset-link" type="button" onClick={() => setSubmitted(false)}>Send another message</button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              className="contact-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <p className="form-title">A little context goes a long way.</p>
              <label htmlFor="name">YOUR NAME</label>
              <input id="name" name="name" placeholder="How should we address you?" autoComplete="name" required />
              <label htmlFor="email">WORK EMAIL</label>
              <input id="email" name="email" type="email" placeholder="you@company.com" autoComplete="email" required />
              <label htmlFor="challenge">WHAT ARE YOU WORKING ON?</label>
              <textarea id="challenge" name="challenge" placeholder="A sentence or two is plenty." rows="3" required />
              <button className="button button-lime form-submit" type="submit">Start a conversation <ArrowUpRight /></button>
              <p className="form-note">Prototype only — your details aren&apos;t sent or stored.</p>
            </motion.form>
          )}
          </AnimatePresence>
        </motion.div>
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#top">
          <span className="wordmark-mark" aria-hidden="true">T</span>
          <span className="wordmark-name">totem<span>tech</span></span>
        </a>
        <span>RUTHLESS SPEED TO RESULTS. SUSTAINED VALUE BEYOND INITIAL IMPACT.</span>
        <a href="#top" className="back-top">BACK TO TOP ↑</a>
        <span className="footer-copy">© TOTEM TECH · MUMBAI, INDIA</span>
      </footer>
      <span className="cursor-follower" ref={cursorRef} aria-hidden="true" />
      </main>
    </MotionConfig>
  )
}

export default App
