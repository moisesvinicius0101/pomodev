

export default function Botao({ children, icone: Icone, variante, cheio, ...props }) {
  const cls = ['btn', variante === 'sec' && 'sec', cheio && 'full'].filter(Boolean).join(' ')
  return (
    <button className={cls} {...props}>
      {Icone && <Icone size={18} />}
      {children}
    </button>
  )
}