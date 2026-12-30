import { useEffect } from 'react'

// «Jingle Bells» (J. L. Pierpont, 1857, dominio público) en caja de música.
// Cada nota es «nombre:tiempos»; sin número dura un tiempo.
const TIEMPO = 0.3
const ESTROFA = `
  D4 B4 A4 G4 D4:3 D4:.5 D4:.5 D4 B4 A4 G4 E4:4
  E4 C5 B4 A4 F#4:4 D5 D5 C5 A4 B4:4
  D4 B4 A4 G4 D4:4 D4 B4 A4 G4 E4:3 E4
  E4 C5 B4 A4 D5 D5 D5 D5 E5 D5 C5 A4 G4:2 D5:2`
const ESTRIBILLO = `
  B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:.5 B4:4
  C5 C5 C5:1.5 C5:.5 C5 B4 B4 B4:.5 B4:.5 B4 A4 A4 B4 A4:2 D5:2
  B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:.5 B4:4
  C5 C5 C5:1.5 C5:.5 C5 B4 B4 B4:.5 B4:.5 D5 D5 C5 A4 G4:4`
const MELODIA = ESTROFA + ESTRIBILLO
// Un acorde por compás
const ACORDES = `
  G G G C Am D D G G G G C Am D D G
  G G G G C G A D G G G G C G D G`
const NOTAS = {
  G: ['G2', 'D3', 'G3', 'B3'],
  C: ['C3', 'G3', 'C4', 'E4'],
  D: ['D3', 'A3', 'C4', 'F#4'],
  Am: ['A2', 'E3', 'A3', 'C4'],
  A: ['A2', 'E3', 'A3', 'C#4'],
}
const SEMITONOS = { C: 0, 'C#': 1, D: 2, E: 4, 'F#': 6, G: 7, A: 9, B: 11 }

const partir = (texto) => texto.trim().split(/\s+/)
const frecuencia = (nota) =>
  440 * 2 ** ((SEMITONOS[nota.slice(0, -1)] + 12 * (nota.at(-1) - 4) - 9) / 12)

const RITMO = 32000
const CAJA = [[1, 1], [2, 0.25], [4, 0.22], [6.3, 0.06]]
const SUAVE = [[1, 1], [2, 0.3]]

// Calcula una vuelta completa. Las colas que pasan del final siguen al principio,
// así el bucle no tiene corte.
function componer() {
  const acordes = partir(ACORDES)
  const onda = new Float32Array(Math.round(acordes.length * 4 * TIEMPO * RITMO))
  const total = onda.length

  const sonar = (frec, t, volumen, cola, armonicos) => {
    const inicio = Math.round(t * RITMO)
    for (const [multiplo, peso] of armonicos) {
      const dura = Math.round((cola / Math.sqrt(multiplo)) * RITMO)
      const caida = Math.exp(-7 / dura)
      const giro = 2 * Math.cos((2 * Math.PI * frec * multiplo) / RITMO)
      // Seno por recurrencia: mucho más barato que Math.sin en cada muestra
      let antes = -Math.sin((2 * Math.PI * frec * multiplo) / RITMO)
      let ahora = 0
      let fuerza = volumen * peso
      for (let i = 0; i < dura; i++) {
        onda[(inicio + i) % total] += ahora * fuerza * Math.min(1, i / 120)
        const luego = giro * ahora - antes
        antes = ahora
        ahora = luego
        fuerza *= caida
      }
    }
  }

  const cascabel = (t, volumen) => {
    const inicio = Math.round(t * RITMO)
    let previo = 0
    for (let i = 0; i < 3200; i++) {
      const ruido = Math.random() * 2 - 1
      onda[(inicio + i) % total] += (ruido - previo) * 0.5 * volumen * Math.exp(-i / 580)
      previo = ruido
    }
  }

  let t = 0
  for (const [nota, duracion = 1] of partir(MELODIA).map((n) => n.split(':'))) {
    sonar(frecuencia(nota) * 2, t, 0.26, 1.5, CAJA)
    t += duracion * TIEMPO
  }
  acordes.forEach((acorde, compas) => {
    const c = compas * 4 * TIEMPO
    const [bajo, quinta, ...resto] = NOTAS[acorde].map(frecuencia)
    sonar(bajo * 2, c, 0.15, 0.9, SUAVE)
    sonar(quinta * 2, c + 2 * TIEMPO, 0.13, 0.9, SUAVE)
    for (const f of resto) {
      sonar(f * 2, c + TIEMPO, 0.055, 0.6, SUAVE)
      sonar(f * 2, c + 3 * TIEMPO, 0.055, 0.6, SUAVE)
    }
    for (let i = 0; i < 4; i++) cascabel(c + i * TIEMPO, i % 2 ? 0.07 : 0.04)
  })
  return onda
}

const GESTOS = ['pointerup', 'click', 'touchend', 'keydown']

export default function Musica() {
  useEffect(() => {
    const ctx = new AudioContext()
    const volumen = ctx.createGain()
    volumen.gain.value = 0.7
    volumen.connect(ctx.destination)
    let activo = true

    const onda = componer()
    const sonido = ctx.createBuffer(1, onda.length, RITMO)
    sonido.copyToChannel(onda, 0)
    const fuente = ctx.createBufferSource()
    fuente.buffer = sonido
    fuente.loop = true
    fuente.connect(volumen)
    fuente.start()

    // Se intenta al abrir. Si el navegador lo bloquea, arranca con el primer gesto
    const sonar = () => {
      if (activo && !document.hidden) ctx.resume().catch(() => {})
    }
    const quitar = () => GESTOS.forEach((g) => removeEventListener(g, sonar))
    ctx.onstatechange = () => {
      if (ctx.state === 'running') quitar()
    }
    GESTOS.forEach((g) => addEventListener(g, sonar))
    sonar()

    // Silencio al cambiar de pestaña o bloquear el móvil
    const visibilidad = () => {
      if (document.hidden) {
        ctx.suspend()
      } else {
        GESTOS.forEach((g) => addEventListener(g, sonar))
        sonar()
      }
    }
    document.addEventListener('visibilitychange', visibilidad)

    return () => {
      activo = false
      quitar()
      document.removeEventListener('visibilitychange', visibilidad)
      ctx.onstatechange = null
      ctx.close()
    }
  }, [])

  return null
}
