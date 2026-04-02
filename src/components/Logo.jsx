import React from 'react'

function Logo() {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {/* Logo Icon */}
      <div className="relative w-8 h-8 sm:w-10 sm:h-10">
        <div className="absolute inset-0 bg-gradient-to-br from-aether-primary via-aether-secondary to-aether-accent rounded-lg opacity-80" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 sm:w-6 sm:h-6 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="12" cy="12" r="3" />
            <circle cx="12" cy="12" r="8" strokeDasharray="4 2" />
            <line x1="12" y1="1" x2="12" y2="4" />
            <line x1="12" y1="20" x2="12" y2="23" />
            <line x1="1" y1="12" x2="4" y2="12" />
            <line x1="20" y1="12" x2="23" y2="12" />
          </svg>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-aether-primary to-transparent rounded-lg opacity-50 animate-pulse" />
      </div>

      {/* Logo Text */}
      <div>
        <h1 className="font-display text-sm sm:text-lg font-bold text-white tracking-wider">
          AI<span className="text-aether-primary"> 용어사전</span>
        </h1>
        <p className="hidden sm:block text-[10px] text-white/50 font-mono">
          인공지능 개념 탐색기
        </p>
      </div>
    </div>
  )
}

export default Logo
