

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import MenuNavegacao from './components/MenuNavegacao'
import Login from './pages/Login'
import Register from './pages/Register'
import Pomodoro from './pages/Pomodoro'
import Chat from './pages/Chat'
import Dashboard from './pages/Dashboard'
import { PomodoroProvider } from './contexts/PomodoroContext'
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Publico><Login /></Publico>} />
        <Route path="/register" element={<Publico><Register /></Publico>} />
        <Route element={<Privado />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<Navigate to={estaLogado() ? '/chat' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}