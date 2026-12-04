

import { useEffect, useRef, useState } from 'react'
import { Send, Lightbulb, Code, GraduationCap, History, ArrowLeft, CalendarDays } from 'lucide-react'

const MODOS = [
  { id: 'dica', nome: 'Dica', Icone: Lightbulb, desc: 'Uma pista do caminho, sem entregar o código.' },
  { id: 'exemplo', nome: 'Exemplo', Icone: Code, desc: 'Um exemplo pequeno do conceito, em outro contexto.' },
  { id: 'senior', nome: 'Sênior', Icone: GraduationCap, desc: 'Como alguém experiente resolveria: mais simples e enxuto.' },
]

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const hojeISO = () => iso(new Date())
const diasAtras = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }
const brData = (s) => s.split('-').reverse().join('/')

const BOAS_VINDAS = {
  de: 'ia',
  texto: 'Oi! Esse é o seu chat de hoje. Eu não entrego o código pronto: escolha Dica, Exemplo ou Sênior e me conta no que você está travado.',
}

// INTEGRAÇÃO: chats salvos → { 'YYYY-MM-DD': [{ de: 'eu' | 'ia', texto }] }
const DEMO_CHATS = {
  [diasAtras(1)]: [
    { de: 'eu', texto: 'Quando uso while em vez de for?' },
    { de: 'ia', texto: 'Pense: você sabe quantas vezes vai repetir? Se sim, for costuma servir. Se depende de uma condição mudar, while.' },
  ],
  [diasAtras(2)]: [
    { de: 'eu', texto: 'PUT ou PATCH para atualizar só o nome?' },
    { de: 'ia', texto: 'Pense no que cada um representa: substituir tudo ou alterar só uma parte.' },
  ],
}

export default function Chat() {
  const hoje = hojeISO()
  const [chats, setChats] = useState({})
  const [dia, setDia] = useState(hoje)
  const [verHistorico, setVerHistorico] = useState(false)
  const [modo, setModo] = useState('dica')
  const [texto, setTexto] = useState('')
  const [digitando, setDigitando] = useState(false)
  const fim = useRef(null)

  useEffect(() => {
    // INTEGRAÇÃO: api.get('/chat').then(({ data }) => setChats(data))
    setChats(DEMO_CHATS)
  }, [])

  const eHoje = dia === hoje
  const msgs = chats[dia] ?? (eHoje ? [BOAS_VINDAS] : [])
  const anteriores = Object.keys(chats).filter((d) => d !== hoje).sort().reverse()
  const modoAtual = MODOS.find((m) => m.id === modo)

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length, digitando, dia])

  const add = (msg) => setChats((c) => ({ ...c, [hoje]: [...(c[hoje] ?? [BOAS_VINDAS]), msg] }))

  async function enviar(e) {
    e.preventDefault()
    const pergunta = texto.trim()
    if (!pergunta || digitando || !eHoje) return
    add({ de: 'eu', texto: pergunta })
    setTexto('')
    setDigitando(true)
    try {
      // INTEGRAÇÃO: o backend salva a mensagem no chat de hoje e responde
      // const { data } = await api.post('/chat', { pergunta, modo })
      // add({ de: 'ia', texto: data.resposta })
      await new Promise((r) => setTimeout(r, 900))
      add({ de: 'ia', texto: `(resposta de teste no modo "${modo}")` })
    } catch {
      add({ de: 'ia', texto: 'Não consegui responder agora. Tente novamente.' })
    } finally {
      setDigitando(false)
    }
  }

  function abrir(d) { setDia(d); setVerHistorico(false) }

  return (
    <main className="page chat">
      <div className="chat-topo">
        <div>
          <h1 className="titulo">Mentor</h1>
          <p className="diachip"><CalendarDays size={14} />{eHoje ? `Hoje · ${brData(hoje)}` : brData(dia)}</p>
        </div>
        {anteriores.length > 0 && (
          <button className="btn sec hist-btn" onClick={() => setVerHistorico(!verHistorico)} aria-expanded={verHistorico}>
            <History size={18} />Anteriores
          </button>
        )}
      </div>

      {verHistorico && (
        <div className="hist">
          {anteriores.map((d) => (
            <button key={d} onClick={() => abrir(d)}><CalendarDays size={14} />{brData(d)}</button>
          ))}
        </div>
      )}

      {!eHoje && (
        <div className="aviso">
          <span>Chat de {brData(dia)}. Só o chat de hoje aceita novas mensagens.</span>
          <button onClick={() => setDia(hoje)}><ArrowLeft size={14} />Voltar para hoje</button>
        </div>
      )}

      <div className="msgs" role="log" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`msg ${m.de}`}>{m.texto}</div>)}
        {digitando && <div className="msg ia digitando"><i /><i /><i /></div>}
        <div ref={fim} />
      </div>

      {eHoje && (
        <>
          <div className="modos">
            {MODOS.map(({ id, nome, Icone }) => (
              <button key={id} className={modo === id ? 'on' : ''} onClick={() => setModo(id)}><Icone size={16} />{nome}</button>
            ))}
          </div>
          <p className="modo-desc">{modoAtual.desc}</p>
          <form className="envio" onSubmit={enviar}>
            <div className="box">
              <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva sua dúvida..." aria-label="Sua dúvida" />
            </div>
            <button className="btn" aria-label="Enviar" disabled={!texto.trim() || digitando}><Send size={20} /></button>
          </form>
        </>
      )}
      {!eHoje && <div style={{ height: 84 }} />}
    </main>
  )
}