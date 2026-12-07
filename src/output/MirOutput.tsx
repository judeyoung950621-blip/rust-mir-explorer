import { lazy, Suspense, useState } from 'react'

const MirGraph = lazy(() => import('./MirGraph'))

export type Compilation =
  | { status: 'idle' | 'compiling' }
  | { status: 'success'; mir: string }
  | { status: 'error'; diagnostics: string }

export function MirOutput({ compilation }: { compilation: Compilation }) {
  const [view, setView] = useState<'text' | 'graph'>('text')
  const showGraph = compilation.status === 'success' && view === 'graph'

  return (
    <section className="panel" aria-labelledby="output-heading">
      <header className="panel-header">
        <h2 id="output-heading">MIR output</h2>
        <div className="output-switch" role="group" aria-label="Output view">
          <button type="button" aria-pressed={!showGraph} onClick={() => setView('text')}>Text</button>
          <button
            type="button"
            aria-pressed={showGraph}
            disabled={compilation.status !== 'success'}
            onClick={() => setView('graph')}
          >
            Graph
          </button>
        </div>
      </header>

      <div className={showGraph ? 'output output-graph' : 'output'} tabIndex={0} aria-labelledby="output-heading" role="region">
        {showGraph && (
          <Suspense fallback={<p className="graph-message" role="status">Loading graph…</p>}>
            <MirGraph mir={compilation.mir} />
          </Suspense>
        )}
        {compilation.status === 'success' && !showGraph && <pre>{compilation.mir}</pre>}
        {compilation.status === 'error' && <pre className="diagnostics">{compilation.diagnostics}</pre>}
        {compilation.status === 'idle' && <p>Compile your Rust code to see its MIR here.</p>}
      </div>
    </section>
  )
}
