import React, { useRef, useMemo, memo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useStore from '../store/useStore'

const ConnectionLine = memo(function ConnectionLine({ startNode, endNode, isHighlighted }) {
  const lineRef = useRef()
  const frameSkip = useRef(0)

  // Create refs for animated positions
  const startPos = useRef(new THREE.Vector3(...startNode.position))
  const endPos = useRef(new THREE.Vector3(...endNode.position))

  useFrame(() => {
    // 하이라이트되지 않은 라인은 매 3프레임마다만 업데이트 (성능 최적화)
    if (!isHighlighted) {
      frameSkip.current++
      if (frameSkip.current < 3) return
      frameSkip.current = 0
    }

    // Update positions from animated nodes
    if (startNode.currentPosition) {
      startPos.current.set(...startNode.currentPosition)
    }
    if (endNode.currentPosition) {
      endPos.current.set(...endNode.currentPosition)
    }

    // Update line geometry
    if (lineRef.current) {
      const positions = lineRef.current.geometry.attributes.position.array
      positions[0] = startPos.current.x
      positions[1] = startPos.current.y
      positions[2] = startPos.current.z
      positions[3] = endPos.current.x
      positions[4] = endPos.current.y
      positions[5] = endPos.current.z
      lineRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  // Initial line positions
  const linePositions = useMemo(() => {
    return new Float32Array([
      ...startNode.position,
      ...endNode.position
    ])
  }, [startNode.position, endNode.position])

  // Gradient color
  const midColor = useMemo(() => {
    const startColor = new THREE.Color(startNode.color)
    const endColor = new THREE.Color(endNode.color)
    return new THREE.Color().lerpColors(startColor, endColor, 0.5)
  }, [startNode.color, endNode.color])

  return (
    <line ref={lineRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2}
          array={linePositions}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial
        color={midColor}
        transparent
        opacity={isHighlighted ? 0.7 : 0.12}
        blending={THREE.AdditiveBlending}
      />
    </line>
  )
})

function ConnectionLines() {
  const nodes = useStore((state) => state.nodes)
  const selectedNodeId = useStore((state) => state.selectedNode?.id)
  const hoveredNodeId = useStore((state) => state.hoveredNode?.id)
  const quizMode = useStore((state) => state.quizMode)

  // 연결선 데이터 메모이제이션
  const lines = useMemo(() => {
    const result = []
    const processed = new Set()

    nodes.forEach(node => {
      node.connections.forEach(targetId => {
        const key = [node.id, targetId].sort().join('-')
        if (!processed.has(key)) {
          const targetNode = nodes.find(n => n.id === targetId)
          if (targetNode) {
            result.push({
              id: key,
              startId: node.id,
              endId: targetId,
            })
            processed.add(key)
          }
        }
      })
    })

    return result
  }, [nodes])

  // Create a map for quick node lookup
  const nodeMap = useMemo(() => {
    const map = {}
    nodes.forEach(node => {
      map[node.id] = node
    })
    return map
  }, [nodes])

  const activeNodeId = selectedNodeId || hoveredNodeId

  // 퀴즈 모드에서는 연결선 숨김 (훅 호출 이후에 체크)
  if (quizMode) return null

  return (
    <group>
      {lines.map((line) => {
        const startNode = nodeMap[line.startId]
        const endNode = nodeMap[line.endId]

        if (!startNode || !endNode) return null

        // Check if this line is connected to selected or hovered node
        const isHighlighted = activeNodeId && (
          line.startId === activeNodeId || line.endId === activeNodeId
        )

        return (
          <ConnectionLine
            key={line.id}
            startNode={startNode}
            endNode={endNode}
            isHighlighted={isHighlighted}
          />
        )
      })}
    </group>
  )
}

export default memo(ConnectionLines)
