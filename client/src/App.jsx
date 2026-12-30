import Bengala from './Bengala.jsx'
import Fuegos from './Fuegos.jsx'
import Musica from './Musica.jsx'
import ayuntamiento from './assets/ayuntamiento.svg'
import foto from './assets/foto.jpeg'

export default function App() {
  return (
    <main className="felicitacion">
      <Fuegos />
      <div className="casas" />
      <div className="plaza" />
      <img className="ayuntamiento" src={ayuntamiento} width="1300" height="1010" alt="" />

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
      <Musica />
    </main>
  )
}
