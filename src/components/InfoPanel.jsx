import React from 'react'
import useStore from '../store/useStore'

function InfoPanel() {
  const selectedNode = useStore((state) => state.selectedNode)
  const isPanelOpen = useStore((state) => state.isPanelOpen)
  const clearSelection = useStore((state) => state.clearSelection)
  const getConnectedNodes = useStore((state) => state.getConnectedNodes)
  const searchAndFlyTo = useStore((state) => state.searchAndFlyTo)
  const levelColors = useStore((state) => state.levelColors)

  const connectedNodes = selectedNode ? getConnectedNodes(selectedNode.id) : []

  return (
    <div
      className={`
        absolute top-16 sm:top-20 right-2 sm:right-4
        w-[calc(100vw-1rem)] sm:w-96 max-w-[400px]
        transition-all duration-500 ease-out pointer-events-auto
        z-[100]
        ${isPanelOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}
      `}
    >
      {selectedNode && (
        <div className="glass glow-border rounded-2xl overflow-hidden max-h-[calc(100vh-5rem)] sm:max-h-[calc(100vh-6rem)] overflow-y-auto shadow-2xl">
          {/* Header */}
          <div
            className="relative p-4 sm:p-6 pb-3 sm:pb-4 sticky top-0 z-10"
            style={{
              background: `linear-gradient(135deg, ${selectedNode.color}25 0%, rgba(5,5,10,0.98) 100%)`
            }}
          >
            <button
              onClick={clearSelection}
              className="absolute top-3 sm:top-4 right-3 sm:right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <svg
                className="w-4 h-4 text-white/70"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3 flex-wrap">
              <div
                className="w-3 sm:w-4 h-3 sm:h-4 rounded-full"
                style={{
                  backgroundColor: selectedNode.color,
                  boxShadow: `0 0 15px ${selectedNode.color}`
                }}
              />
              <span
                className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-mono"
                style={{
                  backgroundColor: `${selectedNode.color}20`,
                  color: selectedNode.color
                }}
              >
                {selectedNode.category}
              </span>
              {selectedNode.level && (
                <span
                  className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-mono"
                  style={{
                    backgroundColor: `${levelColors[selectedNode.level]}20`,
                    color: levelColors[selectedNode.level]
                  }}
                >
                  {selectedNode.level}
                </span>
              )}
            </div>

            <h2
              className="font-display text-xl sm:text-2xl font-bold mb-1"
              style={{ color: selectedNode.color }}
            >
              {selectedNode.term}
            </h2>
            <p className="text-white/60 font-mono text-xs sm:text-sm">
              {selectedNode.fullName}
            </p>
          </div>

          {/* Description */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-white/5">
            <p className="text-white/80 text-sm leading-relaxed">
              {selectedNode.description}
            </p>
          </div>

          {/* Tags */}
          {selectedNode.tags && selectedNode.tags.length > 0 && (
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-white/5">
              <h3 className="text-xs font-mono text-white/40 uppercase tracking-wider mb-2 sm:mb-3">
                태그
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full text-xs font-mono bg-white/5 text-white/50"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Connected Nodes */}
          {connectedNodes.length > 0 && (
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-white/5">
              <h3 className="text-xs font-mono text-white/40 uppercase tracking-wider mb-2 sm:mb-3">
                관련 개념
              </h3>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {connectedNodes.map((node) => (
                  <button
                    key={node.id}
                    onClick={() => searchAndFlyTo(node.id)}
                    className="group flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all active:scale-95"
                  >
                    <div
                      className="w-2 h-2 rounded-full transition-transform group-hover:scale-125"
                      style={{
                        backgroundColor: node.color,
                        boxShadow: `0 0 8px ${node.color}`
                      }}
                    />
                    <span className="text-xs sm:text-sm text-white/70 group-hover:text-white font-mono">
                      {node.term}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-white/5 flex items-center justify-around">
            <div className="text-center">
              <p className="text-base sm:text-lg font-display font-bold text-white">
                {connectedNodes.length}
              </p>
              <p className="text-[9px] sm:text-[10px] text-white/40 font-mono">
                연결 수
              </p>
            </div>
            <div className="h-6 sm:h-8 w-px bg-white/10" />
            <div className="text-center">
              <p className="text-base sm:text-lg font-display font-bold" style={{ color: selectedNode.color }}>
                {selectedNode.category}
              </p>
              <p className="text-[9px] sm:text-[10px] text-white/40 font-mono">
                분류
              </p>
            </div>
          </div>

          <div className="h-1 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      )}
    </div>
  )
}

export default InfoPanel
