import { useState } from 'react'

// El toque que abre el sobre es también el que permite que suene la música
export default function Portada({ alAbrir }) {
  const [saliendo, setSaliendo] = useState(false)
  const [fuera, setFuera] = useState(false)
  if (fuera) return null

  const abrir = () => {
    setSaliendo(true)
    alAbrir()
    setTimeout(() => setFuera(true), 700)
  }

  return (
    <button
      type="button"
      className={saliendo ? 'portada saliendo' : 'portada'}
      onClick={abrir}
      disabled={saliendo}
    >
      <svg className="sobre" viewBox="0 0 320 220" aria-hidden="true">
        <rect width="320" height="220" rx="8" fill="#f3dfc2" />
        <path d="M0 212 122 104h76l122 108q-2 8-8 8H8q-6 0-8-8Z" fill="#fff6e6" />
        <path d="M4 3h312L172 128q-12 10-24 0Z" fill="#fffaf0" stroke="#d9b78f" strokeWidth="2" />
        <circle cx="160" cy="124" r="31" fill="#b3382f" />
        <circle cx="160" cy="124" r="24" fill="none" stroke="#e58a72" strokeWidth="2" />
        <path
          d="M160 110v9M160 129v9M146 124h9M165 124h9M150 114l6 6M164 128l6 6M170 114l-6 6M156 128l-6 6"
          stroke="#ffe3c4"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span>Abrir felicitación</span>
    </button>
  )
}
