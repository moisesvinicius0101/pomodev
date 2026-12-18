

import { LoaderCircle } from 'lucide-react'

export default function Botao({ children, icone: Icone, variante, cheio, carregando = false, disabled = false, ...props }) {
  const cls = ['btn', variante === 'sec' && 'sec', cheio && 'full'].filter(Boolean).join(' ')
  return (
    <button className={cls} disabled={carregando || disabled} aria-busy={carregando} {...props}>
      {carregando
        ? <LoaderCircle className="spinner" size={18} />
        : Icone && <Icone size={18} />}
      {children}
    </button>
  )
}