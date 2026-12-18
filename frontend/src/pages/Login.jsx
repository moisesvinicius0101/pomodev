

import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, Code2 } from 'lucide-react'
import Input from '../components/Input'
import Botao from '../components/Botao'
import api from '../api'
import { loginSchema } from '../validation/authSchemas'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const envioEmCurso = useRef(false)

  async function entrar(e) {
    e.preventDefault()
    if (envioEmCurso.current) return
    setErro('')
    const validacao = loginSchema.safeParse({ email, senha })
    if (!validacao.success) {
      setErro(validacao.error.issues[0]?.message || 'Verifique os dados informados.')
      return
    }
    envioEmCurso.current = true
    setCarregando(true)
    try {
      const data = await api.post('/auth/login', validacao.data)
      localStorage.setItem('token', data.token)
      navigate('/chat')
    } catch (error) {
      setErro(error.message || 'E-mail ou senha incorretos. Tente de novo.')
    } finally {
      envioEmCurso.current = false
      setCarregando(false)
    }
  }

  return (
    <main className="auth">
      <div className="card">
        <div className="logo"><Code2 /> Pomodev</div>
        <p className="sub">Entre para falar com seu mentor e focar nos estudos.</p>
        <form onSubmit={entrar}>
          <Input label="E-mail" name="email" type="email" icone={Mail} placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Senha" name="senha" type="password" icone={Lock} placeholder="Sua senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao cheio icone={LogIn} carregando={carregando}>{carregando ? 'Entrando...' : 'Entrar'}</Botao>
        </form>
        <p className="troca">Ainda não tem conta? <Link to="/register">Criar conta</Link></p>
      </div>
    </main>
  )
}