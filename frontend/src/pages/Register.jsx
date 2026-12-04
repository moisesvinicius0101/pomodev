

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, UserPlus, Code2 } from 'lucide-react'
import Input from '../components/Input'
import Botao from '../components/Botao'
import api from '../api'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function cadastrar(e) {
    e.preventDefault()
    setErro('')
    if (form.senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    setCarregando(true)
    try {
      await api.post('/auth/register', form)
      navigate('/login')
    } catch (error) {
      setErro(error.message || 'Não foi possível criar a conta. Verifique os dados.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="auth">
      <div className="card">
        <div className="logo"><Code2 /> Criar conta</div>
        <p className="sub">Leva menos de um minuto.</p>
        <form onSubmit={cadastrar}>
          <Input label="Nome" name="nome" icone={User} placeholder="Seu nome" value={form.nome} onChange={mudar} required />
          <Input label="E-mail" name="email" type="email" icone={Mail} placeholder="voce@email.com" value={form.email} onChange={mudar} required />
          <Input label="Senha" name="senha" type="password" icone={Lock} placeholder="Mínimo 6 caracteres" value={form.senha} onChange={mudar} required />
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao cheio icone={UserPlus} disabled={carregando}>{carregando ? 'Criando...' : 'Criar conta'}</Botao>
        </form>
        <p className="troca">Já tem conta? <Link to="/login">Entrar</Link></p>
      </div>
    </main>
  )
}