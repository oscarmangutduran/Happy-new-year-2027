import { useEffect } from 'react'

// «Jingle Bells» (J. L. Pierpont, 1857, dominio público) tocada a piano.
// Cada nota es «nombre:tiempos»; sin número dura un tiempo.
const TIEMPO = 0.31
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
// Peso de cada armónico de la cuerda
const PIANO = [1, 0.55, 0.3, 0.2, 0.11, 0.07, 0.04, 0.025]

// Calcula una vuelta completa. Las colas que pasan del final siguen al principio,
// así el bucle no tiene corte.
function componer() {
  const acordes = partir(ACORDES)
  const onda = new Float32Array(Math.round(acordes.length * 4 * TIEMPO * RITMO))
  const total = onda.length

  const tocar = (nota, t, volumen, duracion) => {
    const inicio = Math.round(t * RITMO)
    const base = frecuencia(nota)
    const suelta = Math.round(duracion * RITMO)
    const fin = suelta + Math.round(0.25 * RITMO)
    PIANO.forEach((peso, k) => {
      const n = k + 1
      // Las cuerdas reales desafinan un poco los armónicos altos
      const paso = (2 * Math.PI * base * n * Math.sqrt(1 + 0.0004 * n * n)) / RITMO
      const giro = 2 * Math.cos(paso)
      // Golpe que cae rápido y resonancia larga; los agudos se apagan antes
      const caidaGolpe = Math.exp(-1 / (RITMO * 0.12 / Math.sqrt(n)))
      const caidaCuerda = Math.exp(-1 / (RITMO * 1.3 * Math.sqrt(200 / base) / n))
      const caidaApagado = Math.exp(-1 / (RITMO * 0.06))
      let golpe = volumen * peso * 0.55
      let cuerda = volumen * peso * 0.45
      // Seno por recurrencia: mucho más barato que Math.sin en cada muestra
      let antes = -Math.sin(paso)
      let ahora = 0
      for (let i = 0; i < fin; i++) {
        onda[(inicio + i) % total] += ahora * (golpe + cuerda) * Math.min(1, i / 90)
        const luego = giro * ahora - antes
        antes = ahora
        ahora = luego
        golpe *= caidaGolpe
        cuerda *= caidaCuerda
        if (i > suelta) {
          golpe *= caidaApagado
          cuerda *= caidaApagado
        }
      }
    })
    // Roce del macillo
    let grave = 0
    for (let i = 0; i < 900; i++) {
      grave += (Math.random() * 2 - 1 - grave) * 0.15
      onda[(inicio + i) % total] += grave * volumen * 0.25 * Math.exp(-i / 220)
    }
  }

  let t = 0
  for (const [nota, tiempos = 1] of partir(MELODIA).map((n) => n.split(':'))) {
    const acento = Math.round(t / TIEMPO) % 4 === 0 ? 1.12 : 1
    tocar(nota, t, 0.3 * acento, tiempos * TIEMPO + 0.12)
    t += tiempos * TIEMPO
  }
  acordes.forEach((acorde, compas) => {
    const c = compas * 4 * TIEMPO
    const [bajo, quinta, ...resto] = NOTAS[acorde]
    tocar(bajo, c, 0.2, TIEMPO * 2)
    tocar(quinta, c + 2 * TIEMPO, 0.16, TIEMPO * 2)
    for (const nota of resto) {
      tocar(nota, c + TIEMPO, 0.075, TIEMPO * 0.9)
      tocar(nota, c + 3 * TIEMPO, 0.075, TIEMPO * 0.9)
    }
  })

  // Volumen final parejo y sin saturar
  let pico = 0
  for (const v of onda) pico = Math.max(pico, Math.abs(v))
  return onda.map((v) => (v / pico) * 0.85)
}

// WAV mono de 16 bits
function crearWav(onda) {
  const datos = new DataView(new ArrayBuffer(44 + onda.length * 2))
  const texto = (lugar, s) => [...s].forEach((c, i) => datos.setUint8(lugar + i, c.charCodeAt(0)))
  texto(0, 'RIFF')
  datos.setUint32(4, 36 + onda.length * 2, true)
  texto(8, 'WAVEfmt ')
  datos.setUint32(16, 16, true)
  datos.setUint16(20, 1, true)
  datos.setUint16(22, 1, true)
  datos.setUint32(24, RITMO, true)
  datos.setUint32(28, RITMO * 2, true)
  datos.setUint16(32, 2, true)
  datos.setUint16(34, 16, true)
  texto(36, 'data')
  datos.setUint32(40, onda.length * 2, true)
  onda.forEach((v, i) => {
    datos.setInt16(44 + i * 2, v * 32767, true)
  })
  return new Blob([datos], { type: 'audio/wav' })
}

const GESTOS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']

export default function Musica() {
  useEffect(() => {
    // <audio> y no Web Audio: en iPhone, Web Audio calla con el modo silencio
    const url = URL.createObjectURL(crearWav(componer()))
    const audio = new Audio(url)
    audio.loop = true

    // Se intenta al abrir. Si el navegador lo bloquea, cada gesto lo reintenta
    const sonar = () => {
      if (audio.paused && !document.hidden) audio.play().catch(() => {})
    }
    GESTOS.forEach((g) => addEventListener(g, sonar))
    sonar()

    // Silencio al cambiar de pestaña o bloquear el móvil
    const visibilidad = () => (document.hidden ? audio.pause() : sonar())
    document.addEventListener('visibilitychange', visibilidad)

    return () => {
      GESTOS.forEach((g) => removeEventListener(g, sonar))
      document.removeEventListener('visibilitychange', visibilidad)
      audio.pause()
      URL.revokeObjectURL(url)
    }
  }, [])

  return null
}
