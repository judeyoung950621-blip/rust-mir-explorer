import { useState } from 'react'
import { compileToMir } from './playground'
import { RustEditor } from './RustEditor'

const example = `pub fn absolute_value(x: i32) -> i32 {
    if x >= 0 {
        x
    } else {
        -x
    }
}`

type Compilation =
  | { status: 'idle' | 'compiling' }
  | { status: 'success'; mir: string }
  | { status: 'error'; diagnostics: string }

const statusLabels = {
  idle: 'Ready',
  compiling: 'Compiling…',
  success: 'Compiled',
  error: 'Compilation failed',
}

export function App() {
  const [source, setSource] = useState(example)
  const [compilation, setCompilation] = useState<Compilation>({ status: 'idle' })

  async function compile() {
    setCompilation({ status: 'compiling' })

    try {
      const result = await compileToMir(source)
      setCompilation(result.success
        ? { status: 'success', mir: result.mir }
        : { status: 'error', diagnostics: result.diagnostics })
    } catch (error) {
      setCompilation({
        status: 'error',
        diagnostics: error instanceof Error ? error.message : 'Compilation failed unexpectedly.',
      })
    }
  }

  return (
    <main className="workspace">
      <header className="toolbar">
        <h1>Rust MIR Explorer</h1>
        <div className="compile-controls">
          <span className="status" data-status={compilation.status} role="status">
            {statusLabels[compilation.status]}
          </span>
          <button type="button" onClick={compile} disabled={compilation.status === 'compiling'}>
            Compile to MIR
          </button>
        </div>
      </header>

      <div className="panels">
        <section className="panel" aria-labelledby="source-heading">
          <h2 id="source-heading">Rust source</h2>
          <RustEditor initialSource={example} onChange={setSource} />
        </section>

        <section className="panel" aria-labelledby="output-heading">
          <h2 id="output-heading">MIR output</h2>
          <div className="output" tabIndex={0} aria-labelledby="output-heading" role="region">
            {compilation.status === 'success' && <pre>{compilation.mir}</pre>}
            {compilation.status === 'error' && <pre className="diagnostics">{compilation.diagnostics}</pre>}
            {compilation.status === 'idle' && <p>Compile your Rust code to see its MIR here.</p>}
          </div>
        </section>
      </div>
    </main>
  )
}
