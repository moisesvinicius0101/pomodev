

import { NavLink, useNavigate } from 'react-router-dom'
import { Timer, MessageCircle, BarChart3, LogOut } from 'lucide-react'

const links = [
  { to: '/chat', nome: 'Mentor', Icone: MessageCircle },
  { to: '/pomodoro', nome: 'Foco', Icone: Timer },
  { to: '/dashboard', nome: 'Painel', Icone: BarChart3 },
]

export default function MenuNavegacao() {
  const navigate = useNavigate()
  function sair() {
    
    localStorage.removeItem('token')
    navigate('/login')
  }
  return (
    <nav className="menu" aria-label="Navegação principal">
      {links.map(({ to, nome, Icone }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'ativo' : '')}>
          <Icone size={22} />
          {nome}
        </NavLink>
      ))}
      <button onClick={sair}><LogOut size={22} />Sair</button>
    </nav>
  )
}