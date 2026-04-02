import React, { useState } from 'react'
import SearchBar from './SearchBar'
import InfoPanel from './InfoPanel'
import CategoryFilter from './CategoryFilter'
import Controls from './Controls'
import Logo from './Logo'
import QuizMode from './QuizMode'

function UI() {
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-3 sm:p-4 flex items-start justify-between gap-2 sm:gap-4 z-50">
        <Logo />

        {/* Search - hidden on very small screens, shown in menu */}
        <div className="hidden sm:block flex-1 max-w-xl pointer-events-auto">
          <SearchBar />
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="sm:hidden pointer-events-auto p-2 rounded-lg glass"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {showMobileMenu ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <div className="hidden sm:block w-32 lg:w-48" />
      </div>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="sm:hidden absolute top-16 left-3 right-3 pointer-events-auto space-y-3 z-50">
          <SearchBar />
          <CategoryFilter defaultExpanded={true} />
          <Controls />
        </div>
      )}

      {/* Desktop: Category Filter */}
      <div className="hidden sm:block absolute top-20 left-4 pointer-events-auto z-50 space-y-2">
        <CategoryFilter />
      </div>

      {/* Desktop: Controls */}
      <div className="hidden sm:block absolute bottom-4 left-4 pointer-events-auto z-50">
        <Controls />
      </div>

      {/* Info Panel - highest z-index */}
      <InfoPanel />

      {/* Footer - hidden on mobile */}
      <div className="hidden sm:block absolute bottom-4 right-4 text-right z-50">
        <p className="text-xs text-white/30 font-mono">
          AI 용어 우주
        </p>
      </div>

      {/* Quiz Mode Overlay */}
      <QuizMode />
    </div>
  )
}

export default UI
