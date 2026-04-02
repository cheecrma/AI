import React, { useState } from 'react'
import useStore from '../store/useStore'

function LevelFilter({ defaultExpanded = false }) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const nodes = useStore((state) => state.nodes)
  const activeLevel = useStore((state) => state.activeLevel)
  const setActiveLevel = useStore((state) => state.setActiveLevel)
  const levelColors = useStore((state) => state.levelColors)

  const levels = ['기초', '중급', '심화']

  const levelCounts = nodes.reduce((acc, node) => {
    acc[node.level] = (acc[node.level] || 0) + 1
    return acc
  }, {})

  const levelDescriptions = {
    '기초': '처음 시작하는 분께 추천',
    '중급': '실무에서 자주 사용',
    '심화': '깊은 이해가 필요',
  }

  return (
    <div className="glass glow-border rounded-xl overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-yellow-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span className="text-sm font-mono text-white/70">난이도</span>
          {activeLevel && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: levelColors[activeLevel] + '30',
                color: levelColors[activeLevel]
              }}
            >
              {activeLevel}
            </span>
          )}
        </div>
        <svg
          className={`w-4 h-4 text-white/40 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        className={`
          overflow-hidden transition-all duration-300
          ${isExpanded ? 'max-h-[300px]' : 'max-h-0'}
        `}
      >
        <div className="p-2 border-t border-white/5">
          <button
            onClick={() => setActiveLevel(null)}
            className={`
              w-full px-3 py-2 rounded-lg flex items-center justify-between
              transition-colors text-left
              ${!activeLevel ? 'bg-aether-primary/20 border border-aether-primary/30' : 'hover:bg-white/5'}
            `}
          >
            <span className={`text-sm font-mono ${!activeLevel ? 'text-aether-primary' : 'text-white/70'}`}>
              전체 난이도
            </span>
            <span className="text-xs font-mono text-white/40">
              {nodes.length}
            </span>
          </button>

          {levels.map((level) => (
            <button
              key={level}
              onClick={() => setActiveLevel(level)}
              className={`
                w-full px-3 py-2 rounded-lg flex items-center justify-between
                transition-colors text-left
                ${activeLevel === level ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5'}
              `}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full transition-all ${activeLevel === level ? 'scale-125' : ''}`}
                  style={{
                    backgroundColor: levelColors[level],
                    boxShadow: activeLevel === level ? `0 0 12px ${levelColors[level]}` : `0 0 6px ${levelColors[level]}`
                  }}
                />
                <div>
                  <span
                    className={`text-sm font-mono transition-colors ${activeLevel === level ? 'text-white' : 'text-white/70'}`}
                    style={{ color: activeLevel === level ? levelColors[level] : undefined }}
                  >
                    {level}
                  </span>
                  <p className="text-[10px] text-white/30">{levelDescriptions[level]}</p>
                </div>
              </div>
              <span className="text-xs font-mono text-white/40">
                {levelCounts[level] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LevelFilter
