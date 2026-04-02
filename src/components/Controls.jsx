import React from 'react'
import useStore from '../store/useStore'

function Controls() {
  const showConnections = useStore((state) => state.showConnections)
  const toggleConnections = useStore((state) => state.toggleConnections)
  const startQuiz = useStore((state) => state.startQuiz)

  return (
    <div className="flex flex-col gap-2">
      {/* Connection Toggle */}
      <button
        onClick={toggleConnections}
        className={`
          group flex items-center gap-3 px-4 py-3 rounded-xl
          glass transition-all duration-300
          ${showConnections ? 'glow-border' : 'opacity-70 hover:opacity-100'}
        `}
      >
        <svg
          className={`w-5 h-5 transition-colors ${showConnections ? 'text-aether-primary' : 'text-white/50'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
          />
        </svg>
        <span className="text-sm font-mono text-white/70 group-hover:text-white transition-colors">
          연결선
        </span>
      </button>

      {/* Quiz Mode Button */}
      <button
        onClick={startQuiz}
        className="group flex items-center gap-3 px-4 py-3 rounded-xl glass transition-all duration-300 hover:glow-border"
      >
        <svg
          className="w-5 h-5 text-yellow-400 transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
        <span className="text-sm font-mono text-white/70 group-hover:text-white transition-colors">
          퀴즈 모드
        </span>
      </button>

      {/* Help - desktop only */}
      <div className="hidden sm:block mt-4 p-3 rounded-xl glass-light">
        <p className="text-[10px] font-mono text-white/40 leading-relaxed">
          <span className="text-aether-primary">드래그</span> 회전<br />
          <span className="text-aether-primary">스크롤</span> 확대/축소<br />
          <span className="text-aether-primary">클릭</span> 상세 보기
        </p>
      </div>
    </div>
  )
}

export default Controls
