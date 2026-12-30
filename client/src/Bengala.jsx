import { useEffect, useRef } from 'react'

// Trazos de cada cifra en una caja de 0.62 × 1
const CIFRAS = {
  2: 'M.04,.27C.05,.09 .17,0 .31,0C.47,0 .59,.11 .59,.27C.59,.5 .22,.7 .03,1L.62,1',
  0: 'M.31,0C.52,0 .61,.24 .61,.5C.61,.76 .52,1 .31,1C.1,1 .01,.76 .01,.5C.01,.24 .1,0 .31,0Z',
  7: 'M.02,0L.61,0C.42,.3 .27,.62 .22,1',
}
const PASO = 0.82
const MARGEN = 0.2
const ANCHO = PASO * 3 + 0.62 + MARGEN * 2
const ALTO = 1 + MARGEN * 2
const ESPERA = 0.4
const DURACION = 3.6
const COLORES = ['#ffce82', '#ffa05c', '#fff0d6']

function crearTrazos() {
  let total = 0
  const trazos = [...'2027'].map((cifra, i) => {
    const medida = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    medida.setAttribute('d', CIFRAS[cifra])
    const largo = medida.getTotalLength()
    const inicio = total
    total += largo
    const x0 = MARGEN + i * PASO
    const punto = (s) => {
      const p = medida.getPointAtLength(s)
      return [p.x + x0, p.y + MARGEN]
    }
    const chispas = Array.from({ length: Math.round(largo * 230) }, () => {
      const s = Math.random() * largo
      const [x, y] = punto(s)
      const angulo = Math.random() * Math.PI * 2
      const l = 0.02 + 0.15 * Math.random() ** 3
      return {
        s, x, y,
        dx: Math.cos(angulo) * l,
        dy: Math.sin(angulo) * l,
        fase: Math.random() * Math.PI * 2,
        ritmo: 2 + Math.random() * 4,
        color: COLORES[Math.floor(Math.random() * 3)],
      }
    })
    return { path: new Path2D(CIFRAS[cifra]), largo, inicio, x0, punto, chispas }
  })
  return { trazos, total }
}

export default function Bengala() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const { trazos, total } = crearTrazos()
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    let cuadro
    let inicio

    const pintar = (t) => {
      const escrito = quieto
        ? total
        : Math.max(0, Math.min(1, (t - ESPERA) / DURACION)) * total
      const k = canvas.width / ANCHO
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.setTransform(k, 0, 0, k, 0, 0)
      g.lineCap = g.lineJoin = 'round'

      for (const tr of trazos) {
        const hecho = Math.min(tr.largo, escrito - tr.inicio)
        if (hecho <= 0) continue

        g.lineWidth = 0.004
        for (const c of tr.chispas) {
          if (c.s > hecho) continue
          const b = 0.5 + 0.5 * Math.sin(c.fase + t * c.ritmo)
          const e = 0.75 + 0.25 * b
          g.globalAlpha = 0.15 + 0.75 * b
          g.strokeStyle = c.color
          g.beginPath()
          g.moveTo(c.x + c.dx * 0.2, c.y + c.dy * 0.2)
          g.lineTo(c.x + c.dx * e, c.y + c.dy * e)
          g.stroke()
        }
        g.globalAlpha = 1

        g.save()
        g.translate(tr.x0, MARGEN)
        g.setLineDash([hecho, tr.largo + 1])
        g.shadowColor = '#ff7a4a'
        g.shadowBlur = k * 0.11
        g.strokeStyle = '#ffd896'
        g.lineWidth = 0.036
        g.stroke(tr.path)
        g.shadowBlur = 0
        g.strokeStyle = '#fffaf0'
        g.lineWidth = 0.021
        g.stroke(tr.path)
        g.restore()

        // Punta encendida mientras se escribe
        if (hecho < tr.largo) {
          const [x, y] = tr.punto(hecho)
          g.strokeStyle = '#fff3d8'
          g.lineWidth = 0.006
          for (let i = 0; i < 36; i++) {
            const a = Math.random() * Math.PI * 2
            const l = 0.05 + 0.17 * Math.random()
            g.beginPath()
            g.moveTo(x, y)
            g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
            g.stroke()
          }
        }
      }
    }

    const ajustar = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      if (quieto) pintar(0)
    }
    const animar = (ms) => {
      inicio ??= ms
      pintar((ms - inicio) / 1000)
      cuadro = requestAnimationFrame(animar)
    }

    const observador = new ResizeObserver(ajustar)
    observador.observe(canvas)
    ajustar()
    if (!quieto) cuadro = requestAnimationFrame(animar)
    return () => {
      cancelAnimationFrame(cuadro)
      observador.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      className="bengala"
      style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}
      aria-hidden="true"
    />
  )
}
