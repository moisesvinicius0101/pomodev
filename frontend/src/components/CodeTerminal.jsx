import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import clike from 'react-syntax-highlighter/dist/esm/languages/prism/clike'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

SyntaxHighlighter.registerLanguage('bash', bash)
SyntaxHighlighter.registerLanguage('clike', clike)
SyntaxHighlighter.registerLanguage('css', css)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('js', javascript)
SyntaxHighlighter.registerLanguage('json', json)
SyntaxHighlighter.registerLanguage('markup', markup)
SyntaxHighlighter.registerLanguage('html', markup)
SyntaxHighlighter.registerLanguage('python', python)
SyntaxHighlighter.registerLanguage('py', python)
SyntaxHighlighter.registerLanguage('sql', sql)
SyntaxHighlighter.registerLanguage('typescript', typescript)
SyntaxHighlighter.registerLanguage('ts', typescript)

export default function CodeTerminal({ language, children }) {
  const [copiado, setCopiado] = useState(false)
  const [erro, setErro] = useState('')

  async function copiar() {
    try {
      await navigator.clipboard.writeText(children)
      setCopiado(true)
      setErro('')
      setTimeout(() => setCopiado(false), 1800)
    } catch {
      setErro('Não foi possível copiar o código.')
    }
  }

  return (
    <div className="code-terminal">
      <div className="code-terminal-top">
        <span>{language || 'código'}</span>
        <button type="button" onClick={copiar} aria-label="Copiar código">
          {copiado ? <Check size={14} /> : <Copy size={14} />}
          {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        PreTag="div"
        customStyle={{ margin: 0, padding: '16px', background: 'transparent', overflowX: 'auto' }}
      >
        {children}
      </SyntaxHighlighter>
      {erro && <span className="code-terminal-error" role="status">{erro}</span>}
    </div>
  )
}
