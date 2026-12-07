import { useEffect, useRef } from 'react'
import { editor } from 'monaco-editor/editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import 'monaco-editor/features/bracketMatching/register'
import 'monaco-editor/features/clipboard/register'
import 'monaco-editor/features/comment/register'
import 'monaco-editor/features/find/register'
import 'monaco-editor/features/toggleTabFocusMode/register'
import 'monaco-editor/languages/definitions/rust/register'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

type RustEditorProps = {
  initialSource: string
  onChange: (source: string) => void
}

export function RustEditor({ initialSource, onChange }: RustEditorProps) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!container.current) return

    const model = editor.createModel(initialSource, 'rust')
    const instance = editor.create(container.current, {
      model,
      theme: 'vs-dark',
      ariaLabel: 'Rust source editor',
      automaticLayout: true,
      fontSize: 14,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 12, bottom: 12 },
      tabSize: 4,
    })
    const subscription = model.onDidChangeContent(() => onChange(model.getValue()))

    return () => {
      subscription.dispose()
      instance.dispose()
      model.dispose()
    }
  }, [initialSource, onChange])

  return <div className="editor" ref={container} />
}
