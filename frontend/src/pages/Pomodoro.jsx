
import { useEffect, useState } from 'react'
import { useEffect } from 'react'
import { Play, Pause, RotateCcw, Minus, Plus } from 'lucide-react'
import Botao from '../components/Botao'
import { usePomodoro, FOCO_MIN, FOCO_MAX } from '../contexts/PomodoroContext'

const MODOS = {
  foco: { nome: 'Foco', rotulo: 'Sessão de foco' },
  curta: { nome: 'Pausa curta', rotulo: 'Pausa curta' },
  longa: { nome: 'Pausa longa', rotulo: 'Pausa longa' },
}

const FRASES = [
  'O sucesso é a soma de pequenos esforços repetidos dia após dia.',
  'Um bloco de foco de cada vez.',
  'Feito é o primeiro passo para ficar bom.',
  'Todo bug resolvido ensina alguma coisa.',
  'Comece pequeno, mas comece agora.',
  'Constância vale mais que pressa.',
  'Você não precisa saber tudo para dar o próximo passo.',
  'O código de hoje é o degrau de amanhã.',
  'Descansar também faz parte do progresso.',
  'Errar, ler o erro e tentar de novo: isso é programar.',
]

const sortearFrase = () => FRASES[Math.floor(Math.random() * FRASES.length)]
const dois = (n) => String(n).padStart(2, '0')

export default function Pomodoro() {
  const { modo, segundos, rodando, focoMin, podeAjustar, alternar, ajustarFoco, trocar } = usePomodoro()
  const [frase] = useState(sortearFrase)

  // Mantém a tela acesa enquanto o timer roda (só funciona em HTTPS ou localhost)
  useEffect(() => {
    if (!rodando || !('wakeLock' in navigator)) return
    let ativo = true
    let lock
    navigator.wakeLock.request('screen').then((l) => { ativo ? (lock = l) : l.release() }).catch(() => {})
    return () => { ativo = false; lock?.release() }
  }, [rodando])

  return (
    <main className="page pomo">
      <div className="abas" role="tablist">
        {Object.entries(MODOS).map(([k, m]) => (
          <button key={k} role="tab" aria-selected={modo === k} className={modo === k ? 'on' : ''} onClick={() => trocar(k)}>{m.nome}</button>
        ))}
      </div>

      <div className="tempo" aria-live="off">{dois(Math.floor(segundos / 60))}<span>:</span>{dois(segundos % 60)}</div>
      <div className="pill"><i /> {MODOS[modo].rotulo}</div>

      {modo === 'foco' && (
        <div className="ajuste">
          <button type="button" onClick={() => ajustarFoco(-1)} disabled={!podeAjustar || focoMin === FOCO_MIN} aria-label="Diminuir 5 minutos"><Minus size={16} /></button>
          <span>{focoMin} min</span>
          <button type="button" onClick={() => ajustarFoco(1)} disabled={!podeAjustar || focoMin === FOCO_MAX} aria-label="Aumentar 5 minutos"><Plus size={16} /></button>
        </div>
      )}

      <div className="ctrl">
        <Botao icone={rodando ? Pause : Play} onClick={alternar} disabled={segundos === 0}>{rodando ? 'Pausar' : 'Começar'}</Botao>
        <Botao variante="sec" icone={RotateCcw} onClick={() => trocar(modo)} aria-label="Reiniciar" />
      </div>

      <p className="frase">“{frase}”</p>
    </main>
  )
}