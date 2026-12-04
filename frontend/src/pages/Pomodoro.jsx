
import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import Botao from '../components/Botao'
import api from '../api'

const MODOS = {
  foco: { nome: 'Foco', min: 25, rotulo: 'Sessão de foco' },
  curta: { nome: 'Pausa curta', min: 5, rotulo: 'Pausa curta' },
  longa: { nome: 'Pausa longa', min: 15, rotulo: 'Pausa longa' },
}
const dois = (n) => String(n).padStart(2, '0')

export default function Pomodoro() {
  const [modo, setModo] = useState('foco')
  const [segundos, setSegundos] = useState(MODOS.foco.min * 60)
  const [rodando, setRodando] = useState(false)
  const sessaoSalva = useRef(false)

  // Contagem baseada no relógio (hora de término), não em "-1 por segundo".
  // No celular o navegador pausa os timers quando a tela apaga ou a aba fica
  // em segundo plano; assim o tempo é recalculado certo quando a pessoa volta.
  useEffect(() => {
    if (!rodando) return
    const fim = Date.now() + segundos * 1000
    const tick = () => {
      const restante = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
      setSegundos(restante)
      if (restante === 0) {
        setRodando(false)
        navigator.vibrate?.([200, 100, 200])
        if (modo === 'foco' && !sessaoSalva.current) {
          sessaoSalva.current = true
          const data = new Date()
          const dataIso = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
          api.post('/pomodoro', { minutos: MODOS.foco.min, data: dataIso })
            .catch(() => {})
        }
      }
    }
    const id = setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rodando])

  // Mantém a tela acesa enquanto o timer roda (só funciona em HTTPS ou localhost)
  useEffect(() => {
    if (!rodando || !('wakeLock' in navigator)) return
    let ativo = true
    let lock
    navigator.wakeLock.request('screen').then((l) => { ativo ? (lock = l) : l.release() }).catch(() => {})
    return () => { ativo = false; lock?.release() }
  }, [rodando])

  function trocar(m) {
    setModo(m)
    setRodando(false)
    sessaoSalva.current = false
    setSegundos(MODOS[m].min * 60)
  }

  useEffect(() => {
    document.title = `${dois(Math.floor(segundos / 60))}:${dois(segundos % 60)} · DevMirror`
  }, [segundos])

  return (
    <main className="page pomo">
      <div className="abas" role="tablist">
        {Object.entries(MODOS).map(([k, m]) => (
          <button key={k} role="tab" aria-selected={modo === k} className={modo === k ? 'on' : ''} onClick={() => trocar(k)}>{m.nome}</button>
        ))}
      </div>

      <div className="tempo" aria-live="off">{dois(Math.floor(segundos / 60))}<span>:</span>{dois(segundos % 60)}</div>
      <div className="pill"><i /> {MODOS[modo].rotulo}</div>

      <div className="ctrl">
        <Botao icone={rodando ? Pause : Play} onClick={() => setRodando(!rodando)} disabled={segundos === 0}>{rodando ? 'Pausar' : 'Começar'}</Botao>
        <Botao variante="sec" icone={RotateCcw} onClick={() => trocar(modo)} aria-label="Reiniciar" />
      </div>

      <p className="frase">“O sucesso é a soma de pequenos esforços repetidos dia após dia.”</p>
    </main>
  )
}