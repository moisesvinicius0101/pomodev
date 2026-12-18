

import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import MenuNavegacao from './components/MenuNavegacao'
import Login from './pages/Login'
import Register from './pages/Register'
import Pomodoro from './pages/Pomodoro'
import Chat from './pages/Chat'
import Dashboard from './pages/Dashboard'
import ServidorIndisponivel from './pages/ServidorIndisponivel'
import { PomodoroProvider } from './contexts/PomodoroContext'
import { API_URL } from './api'
import './index.css'

const estaLogado = () => !!localStorage.getItem('token')

function Publico({ children }) {
  return estaLogado() ? <Navigate to="/chat" replace /> : children
}

function Privado() {
  if (!estaLogado()) return <Navigate to="/login" replace />
  return (
    <PomodoroProvider>
      <div className="layout">
        <Outlet />
        <MenuNavegacao />
      </div>
    </PomodoroProvider>
  )
}

function EstadoDoServidor({ children }) {
  const [estado, setEstado] = useState('verificando')
  const [verificandoNovamente, setVerificandoNovamente] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const rotaAnterior = useRef(null)

  const verificarServidor = useCallback(async (manual = false) => {
    if (manual) setVerificandoNovamente(true)
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    try {
      const resposta = await fetch(`${API_URL}/`, { signal: controller.signal, cache: 'no-store' })
      setEstado(resposta.ok ? 'online' : 'offline')
    } catch {
      setEstado('offline')
    } finally {
      window.clearTimeout(timeout)
      if (manual) setVerificandoNovamente(false)
    }
  }, [])

  useEffect(() => {
    const primeiraVerificacao = window.setTimeout(() => verificarServidor(), 0)
    const intervalo = window.setInterval(() => verificarServidor(), 10000)
    return () => {
      window.clearTimeout(primeiraVerificacao)
      window.clearInterval(intervalo)
    }
  }, [verificarServidor])

  useEffect(() => {
    if (estado === 'offline' && location.pathname !== '/offline') {
      rotaAnterior.current = location.pathname
      navigate('/offline', { replace: true })
    }
    if (estado === 'online' && location.pathname === '/offline') {
      navigate(rotaAnterior.current || (estaLogado() ? '/chat' : '/login'), { replace: true })
    }
  }, [estado, location.pathname, navigate])

  if (estado === 'verificando') {
    return (
      <main className="offline-page">
        <div className="offline-card offline-loading" role="status">
          <RefreshLoading />
          <p>Verificando conexão com o servidor...</p>
        </div>
      </main>
    )
  }

  return (
    <Routes>
      <Route path="/offline" element={<ServidorIndisponivel verificando={verificandoNovamente} tentarNovamente={() => verificarServidor(true)} />} />
      {children}
    </Routes>
  )
}

function RefreshLoading() {
  return <span className="offline-loading-spinner" aria-hidden="true" />
}

export default function App() {
  return (
    <BrowserRouter>
      <EstadoDoServidor>
        <Route path="/login" element={<Publico><Login /></Publico>} />
        <Route path="/register" element={<Publico><Register /></Publico>} />
        <Route element={<Privado />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<Navigate to={estaLogado() ? '/chat' : '/login'} replace />} />
      </EstadoDoServidor>
    </BrowserRouter>
  )
}