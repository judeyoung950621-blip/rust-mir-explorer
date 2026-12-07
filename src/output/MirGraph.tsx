import { Background, BaseEdge, Controls, Handle, Position, ReactFlow, type EdgeProps, type NodeProps } from '@xyflow/react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { blockWidth, buildCfg, type BlockNode, type BodyNode, type SpanEdge } from './cfg'
import { parseMir, type MirBlock } from './mir'
import '@xyflow/react/dist/style.css'

function BodyLabel({ data }: NodeProps<BodyNode>) {
  return <div className="cfg-body" title={data.header}>{data.header}</div>
}

function BlockContent({ block }: { block: MirBlock }) {
  return (
    <>
      <strong>{block.id}{block.cleanup ? ' (cleanup)' : ''}</strong>
      <div className="cfg-instructions">{block.instructions.join('\n')}</div>
    </>
  )
}

function BlockLabel({ data: { block } }: NodeProps<BlockNode>) {
  return (
    <div className="cfg-block">
      <BlockContent block={block} />
      <Handle type="target" id="in" position={Position.Top} />
      <Handle type="target" id="span-in" position={Position.Top} className="cfg-span-in" />
      <Handle type="source" id="out" position={Position.Bottom} />
      <Handle type="target" id="back-in" position={Position.Right} className="cfg-back-in" />
      <Handle type="source" id="back-out" position={Position.Right} className="cfg-back-out" />
    </div>
  )
}

function SpanningEdge({
  id, data, sourceX, sourceY, targetX, targetY, markerEnd, style, label, labelStyle, labelBgStyle,
}: EdgeProps<SpanEdge>) {
  if (!data) return null

  const exitY = data.rowBottom + 20
  const entryY = targetY - 20
  // Use the space between rows and the left gutter to bypass intervening blocks.
  const path = `M ${sourceX} ${sourceY} V ${exitY} H ${data.laneX} V ${entryY} H ${targetX} V ${targetY}`

  return (
    <BaseEdge
      id={id}
      path={path}
      markerEnd={markerEnd}
      style={style}
      label={label}
      labelStyle={labelStyle}
      labelBgStyle={labelBgStyle}
      labelX={data.laneX}
      labelY={(exitY + entryY) / 2}
    />
  )
}

const nodeTypes = { body: BodyLabel, block: BlockLabel }
const edgeTypes = { span: SpanningEdge }

export default function MirGraph({ mir }: { mir: string }) {
  const bodies = useMemo(() => parseMir(mir), [mir])
  const measure = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<{ mir: string; graph: ReturnType<typeof buildCfg> }>()

  useLayoutEffect(() => {
    if (!measure.current) return

    // Measure the wrapped content before positioning nodes and fitting the graph.
    const blocks = bodies.flatMap((body) => body.blocks)
    const heights = new Map(Array.from(measure.current.children, (element, index) => [
      blocks[index], Math.ceil(element.getBoundingClientRect().height),
    ]))
    setLayout({ mir, graph: buildCfg(bodies, heights) })
  }, [bodies, mir])

  if (!bodies.length) {
    return <p className="graph-message">No basic blocks found. Switch to Text to inspect the MIR.</p>
  }

  if (layout?.mir !== mir) {
    return (
      <div aria-hidden="true" className="cfg-measure" ref={measure} style={{ width: blockWidth }}>
        {bodies.flatMap(({ blocks }, bodyIndex) => blocks.map((block) => (
          <div className="cfg-block" key={`${bodyIndex}-${block.id}`}>
            <BlockContent block={block} />
          </div>
        )))}
      </div>
    )
  }

  const { nodes, edges } = layout.graph
  return (
    <div className="mir-graph">
      <ReactFlow
        aria-label="MIR control flow graph"
        forceColorMode="dark"
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.12 }}
        minZoom={0.05}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
      >
        <Background gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
