import React, { useState } from 'react'
import useStore from '../store/useStore'

function CategoryFilter({ defaultExpanded = false }) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const categories = useStore((state) => state.categories)
  const activeCategory = useStore((state) => state.activeCategory)
  const setActiveCategory = useStore((state) => state.setActiveCategory)
  const nodes = useStore((state) => state.nodes)

  const categoryCounts = nodes.reduce((acc, node) => {
    acc[node.category] = (acc[node.category] || 0) + 1
    return acc
  }, {})

  return (
    <div className="glass glow-border rounded-xl overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-aether-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
          <span className="text-sm font-mono text-white/70">분류</span>
          {activeCategory && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: categories[activeCategory]?.color + '30',
                color: categories[activeCategory]?.color
              }}
            >
              {activeCategory}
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
          ${isExpanded ? 'max-h-[400px]' : 'max-h-0'}
        `}
      >
        <div className="p-2 border-t border-white/5 max-h-[350px] overflow-y-auto">
          <button
            onClick={() => setActiveCategory(null)}
            className={`
              w-full px-3 py-2 rounded-lg flex items-center justify-between
              transition-colors text-left
              ${!activeCategory ? 'bg-aether-primary/20 border border-aether-primary/30' : 'hover:bg-white/5'}
            `}
          >
            <span className={`text-sm font-mono ${!activeCategory ? 'text-aether-primary' : 'text-white/70'}`}>
              전체 보기
            </span>
            <span className="text-xs font-mono text-white/40">
              {nodes.length}
            </span>
          </button>

          {Object.entries(categories).map(([name, data]) => (
            <button
              key={name}
              onClick={() => setActiveCategory(name)}
              className={`
                w-full px-3 py-2 rounded-lg flex items-center justify-between
                transition-colors text-left
                ${activeCategory === name ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5'}
              `}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full transition-all ${activeCategory === name ? 'scale-125' : ''}`}
                  style={{
                    backgroundColor: data.color,
                    boxShadow: activeCategory === name ? `0 0 12px ${data.color}` : `0 0 6px ${data.color}`
                  }}
                />
                <span
                  className={`text-sm font-mono transition-colors ${activeCategory === name ? 'text-white' : 'text-white/70'}`}
                  style={{ color: activeCategory === name ? data.color : undefined }}
                >
                  {name}
                </span>
              </div>
              <span className="text-xs font-mono text-white/40">
                {categoryCounts[name] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CategoryFilter
