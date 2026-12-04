

import { useEffect, useState } from 'react'
import { Clock, CalendarDays, Sparkles, BookOpenCheck } from 'lucide-react'
import api from '../api'

const fmt = (min) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`
const brData = (iso) => iso.split('-').reverse().join('/')
const hojeISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const POR_PAGINA = 6

export default function Dashboard() {
  const [dias, setDias] = useState([])
  const [resumo, setResumo] = useState(null)
  const [verTodos, setVerTodos] = useState(false)

  useEffect(() => {
    api.get('/dashboard')
      .then((data) => {
        setDias(data.dias)
        setResumo(data.resumo)
      })
      .catch(() => {
        setDias([])
        setResumo(null)
      })
  }, [])

  const estudados = dias.filter((d) => d.minutos > 0).sort((a, b) => b.data.localeCompare(a.data))
  const total = estudados.reduce((s, d) => s + d.minutos, 0)
  const lista = verTodos ? estudados : estudados.slice(0, POR_PAGINA)

  return (
    <main className="page">
      <h1 className="titulo">Painel</h1>
      <p className="sub">Seu tempo de estudo e o resumo do mentor.</p>

      <div className="resumo">
        <div className="stat"><Clock /><b>{fmt(total)}</b><span>Total estudado</span></div>
        <div className="stat"><BookOpenCheck /><b>{estudados.length}</b><span>{estudados.length === 1 ? 'Dia de estudo' : 'Dias de estudo'}</span></div>
      </div>

      <section className="painel ia">
        <h2><Sparkles size={20} />Resumo do mentor</h2>
        {resumo ? (
          <>
            <p>{resumo.texto}</p>
            <div className="topicos">{resumo.topicos.map((t) => <span key={t}>{t}</span>)}</div>
          </>
        ) : (
          <p>Converse com o mentor no chat. Depois o resumo das suas dificuldades aparece aqui.</p>
        )}
      </section>

      <h2 className="subtitulo">Seus dias de estudo</h2>
      {estudados.length === 0 ? (
        <p className="sub">Nenhum estudo ainda. Comece um foco na aba Foco.</p>
      ) : (
        <>
          <div className="dcards">
            {lista.map((d) => (
              <div className="dcard" key={d.data}>
                <div className="horas"><Clock size={20} />{fmt(d.minutos)}</div>
                <div className="data">
                  <CalendarDays size={14} />{brData(d.data)}
                  {d.data === hojeISO() && <em>Hoje</em>}
                </div>
              </div>
            ))}
          </div>

          {estudados.length > POR_PAGINA && (
            <button className="btn sec" style={{ margin: '16px auto 0' }} onClick={() => setVerTodos(!verTodos)}>
              {verTodos ? 'Ver menos' : `Ver mais (${estudados.length - POR_PAGINA})`}
            </button>
          )}
        </>
      )}
    </main>
  )
}