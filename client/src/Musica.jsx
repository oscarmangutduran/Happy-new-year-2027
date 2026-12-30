import { useEffect } from 'react'
import cancion from './music/Jingle Bells - EASY Piano.mp3'

// La grabación trae silencio antes y después: solo se usa este tramo (segundos)
const INICIO = 8.1
const FIN = 90.3

const GESTOS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']

export default function Musica() {
  useEffect(() => {
    const audio = new Audio(cancion)
    audio.loop = true
    audio.preload = 'auto'

    const recortar = () => {
      if (audio.currentTime < INICIO - 0.5 || audio.currentTime >= FIN) {
        audio.currentTime = INICIO
      }
    }
    audio.addEventListener('loadedmetadata', recortar)
    audio.addEventListener('timeupdate', recortar)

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
      audio.removeEventListener('loadedmetadata', recortar)
      audio.removeEventListener('timeupdate', recortar)
      audio.pause()
    }
  }, [])

  return null
}
