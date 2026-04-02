import React, { useState, useRef, useEffect } from 'react'
import useStore from '../store/useStore'

function SearchBar() {
  const inputRef = useRef(null)
  const [isFocused, setIsFocused] = useState(false)

  const searchQuery = useStore((state) => state.searchQuery)
  const searchResults = useStore((state) => state.searchResults)
  const setSearchQuery = useStore((state) => state.setSearchQuery)
  const searchAndFlyTo = useStore((state) => state.searchAndFlyTo)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        inputRef.current?.blur()
        setSearchQuery('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setSearchQuery])

  const handleResultClick = (nodeId) => {
    searchAndFlyTo(nodeId)
    setSearchQuery('')
    inputRef.current?.blur()
  }

  return (
    <div className="relative">
      {/* Search Input */}
      <div
        className={`
          relative flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl
          glass glow-border transition-all duration-300
          ${isFocused ? 'ring-2 ring-aether-primary/50' : ''}
        `}
      >
        <svg
          className="w-4 h-4 sm:w-5 sm:h-5 text-aether-primary flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>

        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder="AI 용어 검색..."
          className="flex-1 bg-transparent text-white placeholder-white/40 font-mono text-sm focus:outline-none min-w-0"
        />

        <div className="hidden md:flex items-center gap-1 text-white/30 text-xs font-mono flex-shrink-0">
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
            Ctrl
          </kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
            K
          </kbd>
        </div>
      </div>

      {/* Search Results */}
      {searchQuery && searchResults.length > 0 && isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl glass glow-border overflow-hidden z-50">
          <div className="max-h-60 sm:max-h-80 overflow-y-auto">
            {searchResults.map((node, index) => (
              <button
                key={node.id}
                onClick={() => handleResultClick(node.id)}
                className={`
                  w-full px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 text-left
                  hover:bg-white/5 active:bg-white/10 transition-colors
                  ${index !== searchResults.length - 1 ? 'border-b border-white/5' : ''}
                `}
              >
                <div
                  className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: node.color,
                    boxShadow: `0 0 10px ${node.color}`
                  }}
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-white">
                      {node.term}
                    </span>
                    <span className="text-xs text-white/40 font-mono truncate">
                      {node.category}
                    </span>
                  </div>
                  <p className="text-xs text-white/50 truncate">
                    {node.fullName}
                  </p>
                </div>

                <svg
                  className="w-4 h-4 text-white/30 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {searchQuery && searchResults.length === 0 && isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 rounded-xl glass glow-border text-center">
          <p className="text-white/50 font-mono text-sm">검색 결과가 없습니다</p>
        </div>
      )}
    </div>
  )
}

export default SearchBar
