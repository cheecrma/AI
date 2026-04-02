import React from 'react'
import { OrbitControls, Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import useStore from '../store/useStore'
import Node from './Node'
import ConnectionLines from './ConnectionLines'
import CameraController from './CameraController'

function Scene() {
  const nodes = useStore((state) => state.nodes)
  const showConnections = useStore((state) => state.showConnections)
  const quizMode = useStore((state) => state.quizMode)

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#00d4ff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#7c3aed" />
      <pointLight position={[0, 20, 0]} intensity={0.3} color="#f472b6" />

      {/* Simple dark background */}
      <color attach="background" args={['#030306']} />

      {/* Minimal stars */}
      <Stars
        radius={200}
        depth={100}
        count={2000}
        factor={3}
        saturation={0}
        fade
        speed={0.2}
      />

      {/* Connection Lines */}
      {showConnections && <ConnectionLines />}

      {/* Nodes */}
      {nodes.map((node) => (
        <Node key={node.id} node={node} />
      ))}

      {/* Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={150}
        rotateSpeed={0.8}
        panSpeed={0.8}
        zoomSpeed={1.2}
        enableDamping={true}
        dampingFactor={0.08}
        makeDefault
      />

      {/* Camera Animation Controller */}
      <CameraController />

      {/* Post-processing */}
      <EffectComposer>
        <Bloom
          intensity={quizMode ? 0.2 : 0.4}
          luminanceThreshold={0.3}
          luminanceSmoothing={0.9}
          blendFunction={BlendFunction.ADD}
        />
      </EffectComposer>
    </>
  )
}

export default Scene
