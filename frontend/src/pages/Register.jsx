

import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, UserPlus, Code2 } from 'lucide-react'
import Input from '../components/Input'
import Botao from '../components/Botao'
import api from '../api'
import { registerSchema } from '../validation/authSchemas'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const envioEmCurso = useRef(false)
  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function cadastrar(e) {
    e.preventDefault()
    if (envioEmCurso.current) return
    setErro('')
    const validacao = registerSchema.safeParse(form)
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message || 'Verifique os dados informados.')
      return
    }
    envioEmCurso.current = true
    setCarregando(true)
    try {
      await api.post('/auth/register', validacao.data)
      navigate('/login')
    } catch (error) {
      setErro(error.message || 'Não foi possível criar a conta. Verifique os dados.')
    } finally {
      envioEmCurso.current = false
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
          <Botao cheio icone={UserPlus} carregando={carregando}>{carregando ? 'Criando...' : 'Criar conta'}</Botao>
        </form>
        <p className="troca">Já tem conta? <Link to="/login">Entrar</Link></p>
      </div>
    </main>
  )
}