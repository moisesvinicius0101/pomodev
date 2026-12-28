import { createContext, useContext, useEffect, useRef, useState } from 'react'
import api from '../api'

const MODOS = {
  foco: { min: 25 },
  curta: { min: 5 },
  longa: { min: 15 },
}

export const FOCO_MIN = 5
export const FOCO_MAX = 70
const PASSO = 5

let audio
// O navegador só libera som depois de um clique, por isso é chamado também no "Começar"
function liberarSom() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return
  audio ??= new Ctx()
  if (audio.state === 'suspended') audio.resume()
}

function apitar(vezes = 1) {
  liberarSom()
  if (!audio) return
  for (let i = 0; i < vezes; i++) {
    const inicio = audio.currentTime + i * 0.35
    const osc = audio.createOscillator()
    const volume = audio.createGain()
    osc.frequency.value = 880
    volume.gain.setValueAtTime(0.3, inicio)
    volume.gain.exponentialRampToValueAtTime(0.001, inicio + 0.25)
    osc.connect(volume).connect(audio.destination)
    osc.start(inicio)
    osc.stop(inicio + 0.25)
  }
}

const dois = (n) => String(n).padStart(2, '0')
const PomodoroContext = createContext(null)

export function PomodoroProvider({ children }) {
  const [modo, setModo] = useState('foco')
  const [focoMin, setFocoMin] = useState(MODOS.foco.min)
  const [segundos, setSegundos] = useState(MODOS.foco.min * 60)
  const [rodando, setRodando] = useState(false)
  const sessaoSalva = useRef(false)

  useEffect(() => {
    document.title = `${dois(Math.floor(segundos / 60))}:${dois(segundos % 60)} · Pomodev`
  }, [segundos])

  useEffect(() => () => { document.title = 'Pomodev' }, [])

  useEffect(() => {
    if (!rodando) return
    const fim = Date.now() + segundos * 1000
    const tick = () => {
      const restante = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
      setSegundos(restante)
      if (restante === 0) {
        setRodando(false)
        navigator.vibrate?.([200, 100, 200])
        apitar(3)
        if (modo === 'foco' && !sessaoSalva.current) {
          sessaoSalva.current = true
          const data = new Date()
          const dataIso = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
          api.post('/pomodoro', { minutos: focoMin, data: dataIso })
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

  function trocar(novoModo) {
    setModo(novoModo)
    setRodando(false)
    sessaoSalva.current = false
    setSegundos((novoModo === 'foco' ? focoMin : MODOS[novoModo].min) * 60)
  }

  function alternar() {
    if (rodando) apitar()
    else liberarSom()
    setRodando(!rodando)
  }

  function ajustarFoco(direcao) {
    const novo = Math.min(FOCO_MAX, Math.max(FOCO_MIN, focoMin + direcao * PASSO))
    setFocoMin(novo)
    setSegundos(novo * 60)
    sessaoSalva.current = false
  }

  // Só deixa ajustar antes de começar ou depois de terminar, para não perder o progresso
  const podeAjustar = !rodando && (segundos === focoMin * 60 || segundos === 0)

  return (
    <PomodoroContext.Provider value={{ modo, segundos, rodando, focoMin, podeAjustar, alternar, ajustarFoco, trocar }}>
      {children}
    </PomodoroContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePomodoro() {
  const context = useContext(PomodoroContext)
  if (!context) throw new Error('usePomodoro deve ser usado dentro de PomodoroProvider.')
  return context
}
