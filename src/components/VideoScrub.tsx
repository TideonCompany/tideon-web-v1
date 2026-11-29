'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import TechText from './TechText'

// Wordmark (TechText) settings
const WORDMARK_INK  = '#1d1d1f'   // letter colour — same charcoal the heading always used
const WORDMARK_TEAL = '#00897b'   // mid tone of the PRINTS gradient — selection frame, specks, labels
const WORDMARK_PAD  = 44          // px of canvas above/below the heading so the hover effects aren't clipped

// Same sizing the text heading used: clamp(56px, 14vw, 118px)
const wordmarkSize = () => Math.min(118, Math.max(56, window.innerWidth * 0.14))

export default function VideoIntro() {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef    = useRef<HTMLVideoElement>(null)
  const videoWrapRef = useRef<HTMLDivElement>(null)

  const [wordSize, setWordSize]   = useState(wordmarkSize)
  // false once the intro has faded out — stops the wordmark animating / catching the cursor while invisible
  const [titleLive, setTitleLive] = useState(true)

  // Wordmark only — independent of the video scroll logic below
  useEffect(() => {
    const onResize = () => setWordSize(wordmarkSize())
    const onScroll = () => setTitleLive(window.scrollY < window.innerHeight * 1.08)
    onScroll()
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Runs before first paint — guaranteed to apply before user sees anything
  useLayoutEffect(() => {
    const video     = videoRef.current
    const container = containerRef.current
    const videoWrap = videoWrapRef.current
    if (!video || !container || !videoWrap) return

    const isMobile =
      /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      'ontouchstart' in window ||
      window.innerWidth <= 1024

    if (isMobile) {
      video.style.setProperty('width',            '100vw',        'important')
      video.style.setProperty('height',           'auto',         'important')
      video.style.setProperty('max-width',        'none',         'important')
      video.style.setProperty('transform',        'translateX(5vw) scale(1.3)', 'important')
      video.style.setProperty('transform-origin', 'center center','important')

      container.style.paddingTop     = '3vh'
      container.style.paddingBottom  = '20vh'
      videoWrap.style.alignItems     = 'center'
      videoWrap.style.justifyContent = 'center'
      videoWrap.style.marginTop      = '0px'
      videoWrap.style.paddingTop     = '0px'
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    const el    = containerRef.current
    if (!video || !el) return

    const isIOS     = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    const isAndroid = /Android/i.test(navigator.userAgent)
    const isMobile  = isIOS || isAndroid

    let rafId       = 0
    let ready       = false
    let displayTime = 0
    let lastTs      = 0

    const onReady = () => {
      if (ready) return
      video.currentTime = 0
      displayTime = 0
      ready = true

      // All platforms except iOS: keep playing at rate 0 — GPU pipeline stays warm,
      // no play/pause = no decode restarts = butter smooth
      if (!isIOS) {
        video.playbackRate = 0
        video.play().catch(() => {})
      }

      rafId = requestAnimationFrame(tick)
    }

    // iOS needs explicit load trigger
    if (isIOS) video.load()

    const tick = (ts: number) => {
      const delta = lastTs ? Math.min(ts - lastTs, 50) : 8
      lastTs = ts

      const scrollY = window.scrollY
      const vh      = window.innerHeight

      el.style.opacity = String(Math.max(0, 1 - scrollY / (vh * 1.08)))

      if (ready && video.duration) {
        const targetProgress = Math.min(1, scrollY / (vh * 1.44))
        const targetTime     = targetProgress * video.duration

        // Universal spring lerp — identical logic for ALL directions and ALL browsers
        // Video stays at playbackRate=0 (GPU warm), we drive currentTime manually
        // No direction switching = no artifacts when reversing scroll
        const tau   = isIOS ? 62 : 32          // iOS WebKit needs slower lerp; desktop snappier
        const factor = 1 - Math.exp(-delta / tau)
        displayTime  += (targetTime - displayTime) * factor
        if (!isIOS) video.playbackRate = 0     // keep frozen — we own the position
        if (!video.seeking) {
          try {
            if (typeof (video as any).fastSeek === 'function') {
              (video as any).fastSeek(displayTime)
            } else {
              video.currentTime = displayTime
            }
          } catch (_) {}
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    video.preload = 'auto'

    // Start RAF immediately — opacity fades on scroll even before video is ready
    rafId = requestAnimationFrame(tick)

    // Fire onReady as early as possible — canplay fires well before canplaythrough
    if (video.readyState >= 2) {
      onReady()
    } else {
      video.addEventListener('canplay', onReady, { once: true })
      video.addEventListener('loadeddata', onReady, { once: true })
      setTimeout(() => { if (!ready) onReady() }, 500)
    }

    return () => {
      cancelAnimationFrame(rafId)
      video.pause()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="fixed top-0 left-0 w-full h-screen z-0 pointer-events-none bg-white"
      style={{
        willChange: 'opacity',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: '6vh',
      }}
    >
      {/* Title */}
      <div
        style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
        className="select-none"
      >
        <h1
          aria-label="TIDEON"
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            height: wordSize * 0.95,   // same slot the text heading occupied (line-height 0.95)
            margin: 0,
            padding: 0,
            color: WORDMARK_INK,
            fontFamily: 'var(--font-outfit), Outfit, system-ui, sans-serif',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: -WORDMARK_PAD,
              bottom: -WORDMARK_PAD,
              pointerEvents: titleLive ? 'auto' : 'none',
            }}
          >
            <TechText
              text="TIDEON"
              fontWeight={900}
              fontSize={wordSize}
              letterSpacing={-0.04}
              color={WORDMARK_INK}
              accentColor={WORDMARK_TEAL}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              introDuration={2}
              clickKick
              draggable={false}
              guides={false}
              sweep={titleLive}
            />
          </div>
        </h1>
        <span
          style={{
            fontFamily: 'var(--font-outfit), Outfit, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(18px, 5vw, 21px)',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            marginTop: '6px',
            display: 'block',
            textAlign: 'center',
            width: '100%',
            background: 'linear-gradient(135deg, #004d40 0%, #00897b 45%, #00f5d1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          PRINTS
        </span>
      </div>

      {/* Video wrapper */}
      <div
        ref={videoWrapRef}
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          marginTop: '1vh',
          overflow: 'hidden',
        }}
      >
        <video
          ref={videoRef}
          src="/Extruder.mp4"
          muted
          playsInline
          preload="auto"
          className="video-scrub-video"
          style={{
            height: 'clamp(300px, 62vh, 700px)',
            width: 'auto',
            maxWidth: '92%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
            margin: '0 auto',
            opacity: 0.92,
          }}
        />
        {/* Bottom fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: '18%',
          background: 'linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.5) 60%, white 100%)',
          pointerEvents: 'none',
        }} />
      </div>

      {/* Scroll arrow */}
      <div
        className="select-none"
        style={{
          position: 'absolute',
          bottom: 'calc(8vh + env(safe-area-inset-bottom, 0px))',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          animation: 'bounce 2s infinite',
          zIndex: 20,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: '#a1a1aa', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 300 }}>Scroll</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M4 7L10 13L16 7" stroke="#a1a1aa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  )
}
