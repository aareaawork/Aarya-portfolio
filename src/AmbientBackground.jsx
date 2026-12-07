import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const AMBIENT_OBJECTS = [
  // Far depth layer (larger, softer, blurred, slower parallax)
  {
    id: 'far-ring-1',
    type: 'ring',
    depth: 'far',
    style: { top: '12%', left: '7%', '--size': '270px', '--tilt-x': '66deg', '--tilt-y': '-20deg' },
    parallax: { y: -210, x: 65, rotation: 36 },
    driftDuration: '21s',
    driftDelay: '0s',
  },
  {
    id: 'far-bubble-1',
    type: 'bubble',
    depth: 'far',
    style: { top: '40%', right: '5%', '--size': '175px' },
    parallax: { y: 200, x: -55 },
    driftDuration: '19s',
    driftDelay: '-4s',
  },
  {
    id: 'far-square-1',
    type: 'square',
    depth: 'far',
    style: { top: '68%', left: '8%', '--size': '146px', '--base-rot': '18deg' },
    parallax: { y: -230, x: 75, rotation: -42 },
    driftDuration: '23s',
    driftDelay: '-7s',
  },

  // Midground layer (medium rings, bubbles, rounded squares, clear parallax)
  {
    id: 'mid-ring-1',
    type: 'ring',
    depth: 'mid',
    mintAccent: true,
    style: { top: '24%', right: '13%', '--size': '165px', '--tilt-x': '58deg', '--tilt-y': '28deg' },
    parallax: { y: -420, x: -95, rotation: -65 },
    driftDuration: '16s',
    driftDelay: '-2s',
  },
  {
    id: 'mid-bubble-1',
    type: 'bubble',
    depth: 'mid',
    style: { top: '16%', left: '24%', '--size': '88px' },
    parallax: { y: 360, x: 85 },
    driftDuration: '14s',
    driftDelay: '-5s',
  },
  {
    id: 'mid-square-1',
    type: 'square',
    depth: 'mid',
    style: { top: '50%', left: '5%', '--size': '84px', '--base-rot': '-14deg' },
    parallax: { y: -440, x: 110, rotation: 70 },
    driftDuration: '17s',
    driftDelay: '-3s',
  },
  {
    id: 'mid-ring-2',
    type: 'ring',
    depth: 'mid',
    style: { top: '62%', right: '16%', '--size': '148px', '--tilt-x': '-62deg', '--tilt-y': '-18deg' },
    parallax: { y: 380, x: -80, rotation: 58 },
    driftDuration: '19s',
    driftDelay: '-9s',
  },
  {
    id: 'mid-bubble-2',
    type: 'bubble',
    depth: 'mid',
    mintAccent: true,
    style: { top: '80%', right: '9%', '--size': '96px' },
    parallax: { y: -450, x: -75 },
    driftDuration: '15s',
    driftDelay: '-6s',
  },
  {
    id: 'mid-square-2',
    type: 'square',
    depth: 'mid',
    style: { top: '34%', left: '46%', '--size': '70px', '--base-rot': '24deg' },
    parallax: { y: -390, x: -90, rotation: -55 },
    driftDuration: '18s',
    driftDelay: '-11s',
  },

  // Foreground layer (smaller, sharper highlights, fastest parallax)
  {
    id: 'fg-bubble-1',
    type: 'bubble',
    depth: 'near',
    style: { top: '28%', left: '12%', '--size': '42px' },
    parallax: { y: -620, x: 120 },
    driftDuration: '11s',
    driftDelay: '-1s',
  },
  {
    id: 'fg-square-1',
    type: 'square',
    depth: 'near',
    mintAccent: true,
    style: { top: '56%', right: '8%', '--size': '46px', '--base-rot': '15deg' },
    parallax: { y: -640, x: -115, rotation: 88 },
    driftDuration: '13s',
    driftDelay: '-4s',
  },
  {
    id: 'fg-ring-1',
    type: 'ring',
    depth: 'near',
    mintAccent: true,
    style: { top: '74%', left: '26%', '--size': '82px', '--tilt-x': '64deg', '--tilt-y': '16deg' },
    parallax: { y: -580, x: 95, rotation: -75 },
    driftDuration: '12s',
    driftDelay: '-8s',
  },
  {
    id: 'fg-bubble-2',
    type: 'bubble',
    depth: 'near',
    style: { top: '86%', left: '62%', '--size': '38px' },
    parallax: { y: -600, x: -90 },
    driftDuration: '10s',
    driftDelay: '-3s',
  },
]

export default function AmbientBackground() {
  const containerRef = useRef(null)

  useEffect(() => {
    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 769px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions
        if (!isDesktop || reduceMotion) return

        AMBIENT_OBJECTS.forEach((item) => {
          const target = containerRef.current?.querySelector(
            `[data-ambient-id="${item.id}"]`
          )
          if (!target) return

          gsap.to(target, {
            y: item.parallax.y,
            x: item.parallax.x,
            rotation: item.parallax.rotation ?? 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.page-shell',
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.2,
            },
          })
        })
      },
      containerRef
    )

    return () => mm.revert()
  }, [])

  return (
    <div ref={containerRef} className="ambient-layer" aria-hidden="true">
      {AMBIENT_OBJECTS.map((item) => (
        <div
          key={item.id}
          data-ambient-id={item.id}
          className={`ambient-item depth-${item.depth}`}
          style={item.style}
        >
          <div
            className={`ambient-drift ambient-${item.type} ${item.mintAccent ? 'has-mint' : ''}`}
            style={{
              '--drift-duration': item.driftDuration,
              '--drift-delay': item.driftDelay,
            }}
          />
        </div>
      ))}
    </div>
  )
}
