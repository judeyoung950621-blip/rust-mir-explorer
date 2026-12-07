import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { MirBlock, MirBody } from './mir'

export type BlockNode = Node<{ block: MirBlock }, 'block'>
export type BodyNode = Node<{ header: string }, 'body'>
export type SpanEdge = Edge<{ laneX: number; rowBottom: number }, 'span'>

export const blockWidth = 264
const columnGap = 48
const rowGap = 64
const sidePadding = 36
const topPadding = 42
const bottomPadding = 28

function arrangeBlocks(blocks: MirBlock[]) {
  const indices = new Map(blocks.map(({ id }, index) => [id, index]))
  const ranks = blocks.map(() => 0)
  const rows: MirBlock[][] = []

  blocks.forEach((block, index) => {
    const rank = ranks[index]
    const row = rows[rank] ??= []
    row.push(block)

    // Advance rows along forward jumps. Loops stay outside the row calculation.
    for (const { target } of block.successors) {
      const next = indices.get(target)
      if (next !== undefined && next > index) {
        ranks[next] = Math.max(ranks[next], rank + 1)
      }
    }
  })

  return { rows, ranks, indices }
}

export function buildCfg(bodies: MirBody[], blockHeights: ReadonlyMap<MirBlock, number>) {
  const nodes: (BlockNode | BodyNode)[] = []
  const edges: (Edge | SpanEdge)[] = []
  let top = 0

  bodies.forEach(({ header, blocks }, bodyIndex) => {
    const { rows, ranks, indices } = arrangeBlocks(blocks)
    const columns = Math.max(...rows.map((row) => row.length))
    const width = columns * (blockWidth + columnGap) - columnGap + 2 * sidePadding
    const rowTops: number[] = []
    let nextRowTop = topPadding
    for (const row of rows) {
      rowTops.push(nextRowTop)
      const rowHeight = Math.max(...row.map((block) => blockHeights.get(block) ?? 0))
      nextRowTop += rowHeight + rowGap
    }
    const height = nextRowTop - rowGap + bottomPadding
    const bodyId = `body-${bodyIndex}`
    nodes.push({
      id: bodyId,
      type: 'body',
      position: { x: -width / 2, y: top },
      width,
      height,
      data: { header },
      focusable: false,
    })
    rows.forEach((row, rank) => {
      const rowWidth = row.length * (blockWidth + columnGap) - columnGap
      row.forEach((block, column) => nodes.push({
        id: `${bodyId}-${block.id}`,
        parentId: bodyId,
        type: 'block',
        position: {
          x: (width - rowWidth) / 2 + column * (blockWidth + columnGap),
          y: rowTops[rank],
        },
        width: blockWidth,
        height: blockHeights.get(block),
        data: { block },
        ariaLabel: `${block.id}${block.cleanup ? ' cleanup' : ''}: ${block.instructions.join(' ')}`,
      }))
    })

    blocks.forEach((block, index) => {
      // A switch can have several labels with the same destination.
      const labelsByTarget = new Map<string, string[]>()
      for (const { target, label } of block.successors) {
        const labels = labelsByTarget.get(target) ?? []
        if (label) labels.push(label)
        labelsByTarget.set(target, labels)
      }

      for (const [target, labels] of labelsByTarget) {
        const next = indices.get(target)
        if (next === undefined) continue

        const rowDistance = ranks[next] - ranks[index]
        const back = rowDistance <= 0
        const spansRows = rowDistance > 1
        const unwind = labels.includes('unwind')
        const color = unwind ? '#e5a47e' : '#9caec2'
        edges.push({
          id: `${bodyId}-${block.id}-${target}`,
          source: `${bodyId}-${block.id}`,
          target: `${bodyId}-${target}`,
          sourceHandle: back ? 'back-out' : 'out',
          targetHandle: back ? 'back-in' : spansRows ? 'span-in' : 'in',
          type: spansRows ? 'span' : 'smoothstep',
          data: spansRows ? {
            laneX: -width / 2 + sidePadding / 2,
            rowBottom: top + rowTops[ranks[index] + 1] - rowGap,
          } : undefined,
          label: labels.join(', '),
          labelStyle: { fill: '#e5e7eb', fontSize: 11 },
          labelBgStyle: { fill: '#16191f', fillOpacity: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
          style: { stroke: color, strokeDasharray: unwind ? '5 4' : undefined },
        })
      }
    })
    top += height + 24
  })

  return { nodes, edges }
}
