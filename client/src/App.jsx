import { useState } from 'react'
import Bengala from './Bengala.jsx'
import Fuegos from './Fuegos.jsx'
import Musica from './Musica.jsx'
import Portada from './Portada.jsx'
import arbol from './assets/arbol.webp'
import luces from './assets/arbol-luces.webp'
import foto from './assets/foto.jpeg'
import iglesia from './assets/iglesia.webp'
import soportales from './assets/soportales.webp'

export default function App() {
  const [abierta, setAbierta] = useState(false)

  return (
    <main className="felicitacion">
      <Fuegos />
      <div className="casas" />
      <div className="plaza" />
      <img className="iglesia" src={iglesia} width="1140" height="1845" alt="" />
      <img className="soportales" src={soportales} width="620" height="1451" alt="" />

      {abierta && (
        <div className="arbol">
          <img src={arbol} width="660" height="1040" alt="" />
          <img className="luces" src={luces} width="660" height="1040" alt="" />
        </div>
      )}
      {abierta && (
        <div className="contenido">
          <h1>
            <Bengala />
            <span className="titulo">Feliz Año Nuevo</span>
            <span className="oculto"> 2027</span>
          </h1>
          <p>Doce campanadas y un año entero por estrenar</p>
          <img
            className="foto"
            src={foto}
            width="1066"
            height="1600"
            alt="Dos personas sonrientes forman un corazón con las manos delante del árbol de Navidad"
          />
        </div>
      )}
      <Portada alAbrir={() => setAbierta(true)} />
      <Musica />
    </main>
  )
}
