

export default function Input({ label, icone: Icone, id, ...props }) {
  const campoId = id || props.name
  return (
    <div className="campo">
      {label && <label htmlFor={campoId}>{label}</label>}
      <div className="box">
        {Icone && <Icone size={18} />}
        <input id={campoId} {...props} />
      </div>
    </div>
  )
}