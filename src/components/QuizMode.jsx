import React, { useCallback, useMemo } from 'react'
import useStore from '../store/useStore'

function QuizMode() {
  // 퀴즈 상태를 하나의 selector로 가져와 리렌더링 최소화
  const quizMode = useStore((state) => state.quizMode)
  const quizQuestion = useStore((state) => state.quizQuestion)
  const quizOptions = useStore((state) => state.quizOptions)
  const quizResult = useStore((state) => state.quizResult)
  const quizScore = useStore((state) => state.quizScore)
  const quizAnswer = useStore((state) => state.quizAnswer)
  const selectedQuizOption = useStore((state) => state.selectedQuizOption)
  const levelColors = useStore((state) => state.levelColors)

  const endQuiz = useStore((state) => state.endQuiz)
  const submitQuizAnswer = useStore((state) => state.submitQuizAnswer)
  const nextQuizQuestion = useStore((state) => state.nextQuizQuestion)

  // 메모이제이션된 콜백
  const handleSubmit = useCallback((optionId) => {
    if (!quizResult) submitQuizAnswer(optionId)
  }, [quizResult, submitQuizAnswer])

  // 정답률 계산 메모이제이션
  const accuracyRate = useMemo(() =>
    quizScore?.total > 0
      ? Math.round((quizScore.correct / quizScore.total) * 100)
      : 0
  , [quizScore?.correct, quizScore?.total])

  if (!quizMode || !quizQuestion) return null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      endQuiz()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm pointer-events-auto"
      onClick={handleBackdropClick}
    >
      <div
        className="glass glow-border rounded-2xl w-full max-w-lg overflow-hidden pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-aether-primary/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-aether-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h2 className="font-display font-bold text-white">퀴즈 모드</h2>
              <p className="text-xs text-white/50 font-mono">
                {quizScore.correct}/{quizScore.total} 정답 ({accuracyRate}%)
              </p>
            </div>
          </div>
          <button
            onClick={endQuiz}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Question - 설명 보고 용어 맞추기 */}
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span
                className="px-2 py-0.5 rounded-full text-xs font-mono"
                style={{
                  backgroundColor: `${levelColors[quizQuestion.level]}20`,
                  color: levelColors[quizQuestion.level]
                }}
              >
                {quizQuestion.level}
              </span>
              <span className="text-xs text-white/40 font-mono">{quizQuestion.category}</span>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-white/80 text-sm leading-relaxed">
                {quizQuestion.description}
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2">
            {quizOptions.map((option) => {
              const isSelected = selectedQuizOption === option.id
              const isCorrect = option.id === quizAnswer.id
              const showResult = quizResult !== null

              let optionStyle = 'bg-white/5 hover:bg-white/10 border-white/10'
              if (showResult) {
                if (isCorrect) {
                  optionStyle = 'bg-green-500/20 border-green-500/50'
                } else if (isSelected && !isCorrect) {
                  optionStyle = 'bg-red-500/20 border-red-500/50'
                } else {
                  optionStyle = 'bg-white/5 border-white/10 opacity-50'
                }
              }

              return (
                <button
                  key={option.id}
                  onClick={() => handleSubmit(option.id)}
                  disabled={!!quizResult}
                  className={`w-full p-4 rounded-xl border transition-all text-left ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: option.color,
                        boxShadow: `0 0 8px ${option.color}`
                      }}
                    />
                    <div>
                      <span className="font-display font-bold text-white">{option.term}</span>
                      <span className="text-white/40 text-sm ml-2">{option.fullName}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Result & Next */}
        {quizResult && (
          <div className="p-4 border-t border-white/10">
            <div className={`flex items-center justify-between p-3 rounded-xl mb-3 ${
              quizResult === 'correct' ? 'bg-green-500/20' : 'bg-red-500/20'
            }`}>
              <span className={`font-display font-bold ${
                quizResult === 'correct' ? 'text-green-400' : 'text-red-400'
              }`}>
                {quizResult === 'correct' ? '정답입니다!' : '오답입니다'}
              </span>
              {quizResult === 'wrong' && (
                <span className="text-sm text-white/60">
                  정답: <span style={{ color: quizAnswer.color }}>{quizAnswer.term}</span>
                </span>
              )}
            </div>
            <button
              onClick={nextQuizQuestion}
              className="w-full py-3 rounded-xl bg-aether-primary/20 text-aether-primary font-display font-bold hover:bg-aether-primary/30 transition-colors"
            >
              다음 문제
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizMode
