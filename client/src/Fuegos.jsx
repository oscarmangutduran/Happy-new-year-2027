import { useEffect, useRef } from 'react'

const COLORES = [
  ['255,120,96', '255,220,185'],
  ['120,226,204', '232,255,240'],
  ['255,196,92', '255,244,206'],
  ['240,130,190', '255,220,236'],
]
const SUBIDA = 0.9
const VIDA = 2.8
const TRAMOS = 7

function crearFuego(x, y, radio, nace) {
  const rayos = []
  for (const [n, m] of [[46, 1], [28, 0.62], [14, 0.3]]) {
    for (let i = 0; i < n; i++) {
      rayos.push({
        a: ((i + Math.random() * 0.6) / n) * Math.PI * 2,
        l: radio * m * (0.86 + Math.random() * 0.18),
      })
    }
  }
  return { x, y, radio, nace, rayos, color: COLORES[Math.floor(Math.random() * 4)] }
}

function pintarFuego(g, f, t, alto) {
  const [color, claro] = f.color
  g.lineCap = 'round'

  if (t < SUBIDA) {
    const y = (p) => alto * 0.8 + (f.y - alto * 0.8) * (1 - (1 - p) ** 2)
    const p = t / SUBIDA
    g.strokeStyle = `rgba(${claro},${0.8 * (1 - p * 0.6)})`
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(f.x, y(Math.max(0, p - 0.09)))
    g.lineTo(f.x, y(p))
    g.stroke()
    return
  }

  const v = (t - SUBIDA) / VIDA
  const brillo = v < 0.5 ? 1 : 1 - (v - 0.5) / 0.5
  const halo = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radio * 1.4)
  halo.addColorStop(0, `rgba(${color},${0.3 * (1 - v)})`)
  halo.addColorStop(1, `rgba(${color},0)`)
  g.fillStyle = halo
  g.fillRect(f.x - f.radio * 1.4, f.y - f.radio * 1.4, f.radio * 2.8, f.radio * 2.8)

  const lugar = (r, p) => {
    const e = 1 - (1 - p) ** 4
    return [
      f.x + Math.cos(r.a) * r.l * e,
      f.y + Math.sin(r.a) * r.l * e + f.radio * 0.4 * p * p,
    ]
  }
  // Un trazo por tramo y no por rayo: muchas menos llamadas por cuadro
  for (let j = 0; j < TRAMOS; j++) {
    const q = (j + 1) / TRAMOS
    g.strokeStyle = `rgba(${q > 0.8 ? claro : color},${brillo * q * q * 0.9})`
    g.lineWidth = (0.6 + 1.7 * q) * Math.max(0.7, f.radio / 170)
    g.beginPath()
    for (const r of f.rayos) {
      g.moveTo(...lugar(r, v * (0.3 + (0.7 * j) / TRAMOS)))
      g.lineTo(...lugar(r, v * (0.3 + 0.7 * q)))
    }
    g.stroke()
  }
}

export default function Fuegos() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    let fuegos = []
    let ancho, alto, cuadro
    let proximo = 0

    const radio = () => Math.min(ancho, alto) * (0.13 + Math.random() * 0.12)

    const ajustar = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      ancho = canvas.clientWidth
      alto = canvas.clientHeight
      canvas.width = Math.round(ancho * dpr)
      canvas.height = Math.round(alto * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.globalCompositeOperation = 'lighter'
      if (quieto) {
        for (const [x, y] of [[0.08, 0.16], [0.55, 0.13], [0.95, 0.3]]) {
          pintarFuego(g, crearFuego(x * ancho, y * alto, radio(), 0), SUBIDA + VIDA * 0.45, alto)
        }
      }
    }

    const animar = (ms) => {
      const t = ms / 1000
      if (t > proximo) {
        fuegos.push(crearFuego(
          (0.04 + Math.random() * 0.92) * ancho,
          (0.08 + Math.random() * 0.38) * alto,
          radio(), t,
        ))
        proximo = t + 0.5 + Math.random() * 0.8
      }
      fuegos = fuegos.filter((f) => t - f.nace < SUBIDA + VIDA)
      g.clearRect(0, 0, ancho, alto)
      for (const f of fuegos) pintarFuego(g, f, Math.max(0, t - f.nace), alto)
      cuadro = requestAnimationFrame(animar)
    }

    // Tocar el cielo lanza un fuego en ese punto
    const lanzar = (e) => {
      if (fuegos.length < 12) {
        fuegos.push(crearFuego(e.clientX, e.clientY, radio(), performance.now() / 1000))
      }
    }

    const observador = new ResizeObserver(ajustar)
    observador.observe(canvas)
    ajustar()
    if (!quieto) {
      cuadro = requestAnimationFrame(animar)
      addEventListener('pointerdown', lanzar)
    }
    return () => {
      cancelAnimationFrame(cuadro)
      removeEventListener('pointerdown', lanzar)
      observador.disconnect()
    }
  }, [])

  return <canvas ref={ref} className="fuegos" aria-hidden="true" />
}
