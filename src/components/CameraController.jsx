import React, { useRef, useEffect, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useStore from '../store/useStore'

function CameraController() {
  const { camera, controls } = useThree()
  const selectedNode = useStore((state) => state.selectedNode)
  const cameraTarget = useStore((state) => state.cameraTarget)
  const [isAnimating, setIsAnimating] = useState(false)
  const targetPosition = useRef(new THREE.Vector3())
  const targetLookAt = useRef(new THREE.Vector3())

  useEffect(() => {
    if (selectedNode && controls) {
      setIsAnimating(true)

      // Use current animated position if available
      const nodePos = selectedNode.currentPosition
        ? new THREE.Vector3(...selectedNode.currentPosition)
        : new THREE.Vector3(...selectedNode.position)

      const camPos = camera.position.clone()

      // Direction from node to current camera, normalized
      const direction = new THREE.Vector3().subVectors(camPos, nodePos).normalize()

      // New position: 18 units away from the node
      targetPosition.current.copy(nodePos).add(direction.multiplyScalar(18))
      targetLookAt.current.copy(nodePos)

      // Temporarily disable controls during animation
      controls.enabled = false
    }
  }, [selectedNode, camera, controls])

  useFrame(() => {
    if (isAnimating && controls && selectedNode) {
      // Update target to follow animated node
      if (selectedNode.currentPosition) {
        targetLookAt.current.set(...selectedNode.currentPosition)
      }

      // Smooth camera movement
      camera.position.lerp(targetPosition.current, 0.06)

      // Update orbit controls target
      controls.target.lerp(targetLookAt.current, 0.06)
      controls.update()

      // Check if animation is complete
      const posDistance = camera.position.distanceTo(targetPosition.current)
      const targetDistance = controls.target.distanceTo(targetLookAt.current)

      if (posDistance < 0.1 && targetDistance < 0.1) {
        setIsAnimating(false)
        controls.enabled = true
      }
    }
  })

  return null
}

export default CameraController
