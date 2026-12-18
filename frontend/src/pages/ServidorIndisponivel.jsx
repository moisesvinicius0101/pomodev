import { CloudOff, RefreshCw } from 'lucide-react'

export default function ServidorIndisponivel({ verificando, tentarNovamente }) {
  return (
    <main className="offline-page">
      <section className="offline-card" role="status" aria-live="polite">
        <div className="offline-icon"><CloudOff size={48} /></div>
        <h1>Servidor fora do ar</h1>
        <p>Estamos com uma instabilidade temporária. O Pomodev voltará assim que o servidor estiver disponível.</p>
        <p className="offline-status">
          {verificando ? 'Tentando reconectar...' : 'Nova tentativa automática a cada 10 segundos.'}
        </p>
        <button className="btn full" type="button" onClick={tentarNovamente} disabled={verificando}>
          <RefreshCw className={verificando ? 'spinner' : ''} size={18} />
          {verificando ? 'Tentando...' : 'Tentar novamente'}
        </button>
      </section>
    </main>
  )
}
