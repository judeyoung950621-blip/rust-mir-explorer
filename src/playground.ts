const endpoint = 'https://play.rust-lang.org/compile'
const timeoutMs = 30_000

type CompilationResult =
  | { success: true; mir: string }
  | { success: false; diagnostics: string }

type PlaygroundResponse = {
  success?: boolean
  code?: string
  stderr?: string
}

export async function compileToMir(source: string): Promise<CompilationResult> {
  const signal = AbortSignal.timeout(timeoutMs)
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      channel: 'stable',
      mode: 'debug',
      edition: '2024',
      crateType: 'lib',
      tests: false,
      target: 'mir',
      code: source,
    }),
    signal,
  }).catch(() => {
    if (signal.aborted) throw new Error('The Rust Playground request timed out. Try again.')
    throw new Error('Could not reach the Rust Playground. Check your connection and try again.')
  })

  if (!response.ok) {
    throw new Error(`The Rust Playground returned HTTP ${response.status}. Try again.`)
  }

  const result = await response.json().catch(() => {
    if (signal.aborted) throw new Error('The Rust Playground request timed out. Try again.')
    throw new Error('The Rust Playground returned an unreadable response.')
  }) as PlaygroundResponse | null

  if (result?.success === false) {
    return {
      success: false,
      diagnostics: typeof result.stderr === 'string' && result.stderr.trim()
        ? result.stderr
        : 'The Rust compiler did not provide diagnostics.',
    }
  }

  if (result?.success !== true || typeof result.code !== 'string') {
    throw new Error('The Rust Playground response did not contain MIR output.')
  }

  return { success: true, mir: result.code }
}
