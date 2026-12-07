export type MirSuccessor = { target: string; label?: string }

export type MirBlock = {
  id: string
  cleanup: boolean
  instructions: string[]
  successors: MirSuccessor[]
}

export type MirBody = { header: string; blocks: MirBlock[] }

function parseSuccessors(terminator: string): MirSuccessor[] {
  const jump = / -> (bb\d+);$/.exec(terminator)
  if (jump) return [{ target: jump[1] }]

  const targets = / -> \[([^[]*)\];$/.exec(terminator)
  if (!targets) return []

  return targets[1].split(',').flatMap((successor) => {
    const target = /^(?:(.+):\s*)?(bb\d+)$/.exec(successor.trim())
    return target ? [{ target: target[2], label: target[1] }] : []
  })
}

export function parseMir(source: string): MirBody[] {
  const bodies: MirBody[] = []
  // rustc prints bodies at column zero and basic blocks one indentation level in.
  const bodyHeaders = /^(\S[^\r\n]*?) \{\r?\n([\s\S]*?)^\}\r?$/gm
  const blockHeaders = /^ {4}(bb\d+)( \(cleanup\))?: \{\r?\n([\s\S]*?)^ {4}\}\r?$/gm

  for (const [, header, contents] of source.matchAll(bodyHeaders)) {
    const blocks: MirBlock[] = []
    for (const [, id, cleanup, instructionsText] of contents.matchAll(blockHeaders)) {
      const instructions = instructionsText.trim().split(/\r?\n/).map((line) => line.trim())
      blocks.push({
        id,
        cleanup: Boolean(cleanup),
        instructions,
        successors: parseSuccessors(instructions.at(-1) ?? ''),
      })
    }
    if (blocks.length) bodies.push({ header, blocks })
  }

  return bodies
}
