import { createContext, useContext, useEffect, useRef, useState } from 'react'
import api from '../api'

const MODOS = {
  foco: { min: 25 },
  curta: { min: 5 },
  longa: { min: 15 },
}

const dois = (n) => String(n).padStart(2, '0')
const PomodoroContext = createContext(null)

export function PomodoroProvider({ children }) {
  const [modo, setModo] = useState('foco')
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

  function trocar(novoModo) {
    setModo(novoModo)
    setRodando(false)
    sessaoSalva.current = false
    setSegundos(MODOS[novoModo].min * 60)
  }

  return (
    <PomodoroContext.Provider value={{ modo, segundos, rodando, setRodando, trocar }}>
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
