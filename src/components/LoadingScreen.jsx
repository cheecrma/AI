import React from 'react'

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-aether-dark flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-6">
          {/* Outer ring */}
          <div className="absolute inset-0 border-2 border-aether-primary/30 rounded-full animate-spin"
               style={{ animationDuration: '3s' }} />
          {/* Middle ring */}
          <div className="absolute inset-2 border-2 border-aether-secondary/40 rounded-full animate-spin"
               style={{ animationDuration: '2s', animationDirection: 'reverse' }} />
          {/* Inner ring */}
          <div className="absolute inset-4 border-2 border-aether-accent/50 rounded-full animate-spin"
               style={{ animationDuration: '1.5s' }} />
          {/* Core */}
          <div className="absolute inset-8 bg-aether-primary/20 rounded-full animate-pulse" />
        </div>
        <h2 className="font-display text-xl text-aether-primary glow-text mb-2">
          AETHER-NODE
        </h2>
        <p className="font-mono text-sm text-white/50">
          Initializing Neural Network...
        </p>
      </div>
    </div>
  )
}

export default LoadingScreen
