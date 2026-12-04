

import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import MenuNavegacao from './components/MenuNavegacao'
import Login from './pages/Login'
import Register from './pages/Register'
import Pomodoro from './pages/Pomodoro'
import Chat from './pages/Chat'
import Dashboard from './pages/Dashboard'
import './index.css'

// INTEGRAÇÃO: ajuste conforme sua autenticação (token, contexto, etc.)
const estaLogado = () => !!localStorage.getItem('token')

function Privado() {
  if (!estaLogado()) return <Navigate to="/login" replace />
  return (
    <div className="layout">
      <Outlet />
      <MenuNavegacao />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Privado />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}