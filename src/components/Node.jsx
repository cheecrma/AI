import React, { useRef, useState, useMemo, memo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Sphere, Ring } from '@react-three/drei'
import * as THREE from 'three'
import useStore from '../store/useStore'

// 재사용할 벡터 객체 (매 프레임 생성 방지)
const tempVector = new THREE.Vector3()
const cameraDistance = new THREE.Vector3()

const Node = memo(function Node({ node }) {
  const groupRef = useRef()
  const meshRef = useRef()
  const glowRef = useRef()
  const ringRef = useRef()
  const [hovered, setHovered] = useState(false)
  const { camera } = useThree()

  // 선택적 구독으로 리렌더링 최소화
  const selectedNodeId = useStore((state) => state.selectedNode?.id)
  const hoveredNodeId = useStore((state) => state.hoveredNode?.id)
  const selectedConnections = useStore((state) => state.selectedNode?.connections)
  const setSelectedNode = useStore((state) => state.setSelectedNode)
  const setHoveredNode = useStore((state) => state.setHoveredNode)
  const activeCategory = useStore((state) => state.activeCategory)
  const activeLevel = useStore((state) => state.activeLevel)
  const quizMode = useStore((state) => state.quizMode)

  const isSelected = selectedNodeId === node.id
  const isHovered = hoveredNodeId === node.id
  const isConnected = selectedConnections?.includes(node.id)
  const isCategoryFiltered = activeCategory && node.category !== activeCategory
  const isLevelFiltered = activeLevel && node.level !== activeLevel
  // 퀴즈 모드에서는 필터링 무시
  const isFiltered = !quizMode && (isCategoryFiltered || isLevelFiltered)
  const isHighlighted = isSelected || isHovered || isConnected

  // Colors (메모이제이션)
  const activeColor = useMemo(() => new THREE.Color(node.color), [node.color])
  const grayColor = useMemo(() => new THREE.Color('#333340'), [])
  const displayColor = isFiltered ? grayColor : activeColor

  // Animation offset for floating
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, [])

  // Store current position for connection lines
  const currentPosition = useRef([...node.position])
  const isNearCamera = useRef(false)
  const frameSkip = useRef(0)

  useFrame((state) => {
    // 필터링된 노드는 프레임 스킵하여 성능 개선 (매 3프레임마다만 업데이트)
    if (isFiltered) {
      frameSkip.current++
      if (frameSkip.current < 3) return
      frameSkip.current = 0
    }

    if (groupRef.current && node.orbit) {
      const time = state.clock.elapsedTime

      // Slow orbital motion around Y-axis
      const angle = node.orbit.offset + time * node.orbit.speed
      const x = node.orbit.radius * Math.cos(angle)
      const z = node.orbit.radius * Math.sin(angle)

      // Gentle Y oscillation
      const yOffset = Math.sin(time * 0.3 + floatOffset) * node.orbit.tilt * 2
      const y = node.orbit.baseY + yOffset

      // Gentle floating effect on top of orbit
      const float = Math.sin(time * 0.5 + floatOffset) * 0.1

      groupRef.current.position.set(x, y + float, z)

      // Update stored position for connection lines
      currentPosition.current[0] = x
      currentPosition.current[1] = y + float
      currentPosition.current[2] = z
      node.currentPosition = currentPosition.current

      // 카메라와의 거리 계산 (라벨 표시 여부 결정)
      cameraDistance.set(x, y + float, z).sub(camera.position)
      isNearCamera.current = cameraDistance.length() < 50
    }

    if (meshRef.current) {
      const targetScale = isSelected ? 1.4 : isHovered ? 1.25 : isConnected ? 1.15 : 1
      tempVector.set(targetScale, targetScale, targetScale)
      meshRef.current.scale.lerp(tempVector, 0.08)
    }

    if (glowRef.current) {
      const intensity = isFiltered ? 0.05 : (0.4 + Math.sin(state.clock.elapsedTime * 1.5 + floatOffset) * 0.15)
      glowRef.current.material.opacity = isHighlighted ? intensity + 0.25 : intensity
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.4
    }
  })

  const handleClick = (e) => {
    e.stopPropagation()
    setSelectedNode(node.id)
  }

  const handlePointerOver = (e) => {
    e.stopPropagation()
    setHovered(true)
    setHoveredNode(node.id)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = () => {
    setHovered(false)
    setHoveredNode(null)
    document.body.style.cursor = 'default'
  }

  return (
    <group ref={groupRef} position={node.position}>
      {/* Inner mesh group for scaling */}
      <group ref={meshRef}>
        {/* Outer glow sphere - 세그먼트 줄임 */}
        <Sphere args={[1.1, 16, 16]} ref={glowRef}>
          <meshBasicMaterial
            color={displayColor}
            transparent
            opacity={isFiltered ? 0.02 : 0.12}
            side={THREE.BackSide}
          />
        </Sphere>

        {/* Main sphere - 세그먼트 줄임 */}
        <Sphere
          args={[0.7, 16, 16]}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <meshStandardMaterial
            color={displayColor}
            emissive={displayColor}
            emissiveIntensity={isFiltered ? 0.05 : (isHighlighted ? 0.7 : 0.35)}
            metalness={0.4}
            roughness={isFiltered ? 0.8 : 0.3}
          />
        </Sphere>

        {/* Core glow - 세그먼트 줄임 */}
        {!isFiltered && (
          <Sphere args={[0.35, 8, 8]}>
            <meshBasicMaterial
              color="white"
              transparent
              opacity={0.75}
            />
          </Sphere>
        )}

        {/* Selection ring */}
        {isSelected && (
          <Ring args={[1.3, 1.5, 32]} ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
            <meshBasicMaterial
              color={activeColor}
              transparent
              opacity={0.7}
              side={THREE.DoubleSide}
            />
          </Ring>
        )}
      </group>

      {/* Label - 선택/호버/연결된 노드만 표시 (성능 최적화) */}
      {!isFiltered && isHighlighted && (
        <Html
          center
          sprite
          transform
          scale={0.5}
          zIndexRange={[0, 10]}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          position={[0, 1.5, 0]}
          occlude={false}
        >
          <div className="relative">
            <div
              className="font-display text-base font-bold whitespace-nowrap px-4 py-2 rounded-full scale-110"
              style={{
                color: node.color,
                textShadow: `0 0 12px ${node.color}`,
                background: 'rgba(5, 5, 10, 0.85)',
                border: `1px solid ${node.color}40`,
                boxShadow: `0 0 25px ${node.color}60`
              }}
            >
              {node.term}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
})

export default Node
