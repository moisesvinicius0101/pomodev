

import { useEffect, useRef, useState } from 'react'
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
  const [bloqueadoAte, setBloqueadoAte] = useState(() =>
    Number(sessionStorage.getItem('loginRateLimitUntil') || 0)
  )
  const [segundosRestantes, setSegundosRestantes] = useState(0)
  const envioEmCurso = useRef(false)

  useEffect(() => {
    if (!bloqueadoAte) {
      setSegundosRestantes(0)
      return undefined
    }

    const atualizarContagem = () => {
      const restantes = Math.max(0, Math.ceil((bloqueadoAte - Date.now()) / 1000))
      setSegundosRestantes(restantes)
      if (restantes === 0) {
        sessionStorage.removeItem('loginRateLimitUntil')
        setBloqueadoAte(0)
      }
    }

    atualizarContagem()
    const intervalo = window.setInterval(atualizarContagem, 250)
    return () => window.clearInterval(intervalo)
  }, [bloqueadoAte])

  function iniciarBloqueio(segundos) {
    const duracao = Math.max(1, Math.ceil(Number(segundos) || 900))
    const termino = Date.now() + duracao * 1000
    sessionStorage.setItem('loginRateLimitUntil', String(termino))
    setBloqueadoAte(termino)
  }

  function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60)
    const resto = segundos % 60
    return `${String(minutos).padStart(2, '0')}:${String(resto).padStart(2, '0')}`
  }

  async function entrar(e) {
    e.preventDefault()
    if (envioEmCurso.current || segundosRestantes > 0) return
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
      if (error.status === 429) {
        iniciarBloqueio(error.retryAfter)
        setErro('')
        return
      }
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
          <Botao
            cheio
            icone={LogIn}
            carregando={carregando}
            disabled={segundosRestantes > 0}
          >
            {segundosRestantes > 0
              ? `Tente novamente em ${formatarTempo(segundosRestantes)}`
              : carregando ? 'Entrando...' : 'Entrar'}
          </Botao>
        </form>
        <p className="troca">Ainda não tem conta? <Link to="/register">Criar conta</Link></p>
      </div>
    </main>
  )
}