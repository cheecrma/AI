import { create } from 'zustand'
import glossaryData from '../data/glossary.json'

// Calculate 3D positions in a spherical atomic structure
function calculateNodePositions(nodes) {
  const positionedNodes = []
  const totalNodes = nodes.length

  // Use Fibonacci sphere algorithm for even distribution
  const goldenRatio = (1 + Math.sqrt(5)) / 2
  const angleIncrement = Math.PI * 2 * goldenRatio

  // Scale radius based on node count for better distribution
  const baseRadiusMin = Math.max(15, 10 + totalNodes * 0.08)
  const baseRadiusMax = baseRadiusMin + 15

  nodes.forEach((node, index) => {
    // Fibonacci sphere distribution
    const t = index / totalNodes
    const inclination = Math.acos(1 - 2 * t)
    const azimuth = angleIncrement * index

    // Vary radius based on category for layered effect
    const categoryKeys = Object.keys(glossaryData.categories)
    const categoryIndex = categoryKeys.indexOf(node.category)
    const categoryRatio = categoryIndex / Math.max(categoryKeys.length - 1, 1)
    const baseRadius = baseRadiusMin + categoryRatio * (baseRadiusMax - baseRadiusMin)
    const radiusVariation = (Math.random() - 0.5) * 4
    const radius = baseRadius + radiusVariation

    const x = radius * Math.sin(inclination) * Math.cos(azimuth)
    const y = radius * Math.sin(inclination) * Math.sin(azimuth)
    const z = radius * Math.cos(inclination)

    // Orbital parameters for animation - slower for more nodes
    const orbitRadius = Math.sqrt(x * x + z * z) // Distance from Y-axis
    const orbitSpeed = 0.008 + Math.random() * 0.007 // Very slow, varied speeds
    const orbitOffset = Math.atan2(z, x) // Initial angle
    const orbitTilt = (Math.random() - 0.5) * 0.2 // Slight Y variation

    positionedNodes.push({
      ...node,
      position: [x, y, z],
      orbit: {
        radius: orbitRadius,
        speed: orbitSpeed,
        offset: orbitOffset,
        tilt: orbitTilt,
        baseY: y
      }
    })
  })

  return positionedNodes
}

// 난이도별 색상
const levelColors = {
  '기초': '#4ade80',
  '중급': '#fbbf24',
  '심화': '#f472b6'
}

const useStore = create((set, get) => ({
  // Data
  nodes: calculateNodePositions(glossaryData.nodes),
  categories: glossaryData.categories,
  levelColors,

  // UI State
  selectedNode: null,
  hoveredNode: null,
  searchQuery: '',
  searchResults: [],
  activeCategory: null,
  activeLevel: null,  // 난이도 필터
  showConnections: true,
  cameraTarget: null,
  isPanelOpen: false,

  // Quiz Mode State
  quizMode: false,
  quizQuestion: null,
  quizOptions: [],
  quizAnswer: null,
  quizResult: null,  // 'correct' | 'wrong' | null
  quizScore: { correct: 0, total: 0 },
  quizType: 'term',  // 'term' (용어 맞추기) | 'meaning' (뜻 맞추기)
  selectedQuizOption: null,  // 사용자가 선택한 답

  // Actions
  setSelectedNode: (nodeId) => {
    const node = get().nodes.find(n => n.id === nodeId)
    set({
      selectedNode: node,
      isPanelOpen: !!node,
      cameraTarget: node ? node.position : null
    })
  },

  clearSelection: () => {
    set({
      selectedNode: null,
      isPanelOpen: false,
      cameraTarget: null
    })
  },

  setHoveredNode: (nodeId) => {
    const node = nodeId ? get().nodes.find(n => n.id === nodeId) : null
    set({ hoveredNode: node })
  },

  setSearchQuery: (query) => {
    const nodes = get().nodes
    const results = query.trim()
      ? nodes.filter(node =>
          node.term.toLowerCase().includes(query.toLowerCase()) ||
          node.fullName.toLowerCase().includes(query.toLowerCase()) ||
          node.description.toLowerCase().includes(query.toLowerCase())
        )
      : []
    set({ searchQuery: query, searchResults: results })
  },

  searchAndFlyTo: (nodeId) => {
    const node = get().nodes.find(n => n.id === nodeId)
    if (node) {
      set({
        selectedNode: node,
        isPanelOpen: true,
        cameraTarget: node.position,
        searchQuery: '',
        searchResults: []
      })
    }
  },

  setActiveCategory: (category) => {
    set({ activeCategory: category === get().activeCategory ? null : category })
  },

  setActiveLevel: (level) => {
    set({ activeLevel: level === get().activeLevel ? null : level })
  },

  toggleConnections: () => {
    set({ showConnections: !get().showConnections })
  },

  // 학습 경로 계산 - BFS로 선행 개념 찾기
  getLearningPath: (nodeId) => {
    const nodes = get().nodes
    const targetNode = nodes.find(n => n.id === nodeId)
    if (!targetNode) return []

    // 역방향 연결 맵 생성 (이 노드를 참조하는 노드들)
    const reverseConnections = {}
    nodes.forEach(node => {
      node.connections.forEach(connId => {
        if (!reverseConnections[connId]) {
          reverseConnections[connId] = []
        }
        reverseConnections[connId].push(node.id)
      })
    })

    // 난이도 순서
    const levelOrder = { '기초': 0, '중급': 1, '심화': 2 }
    const targetLevel = levelOrder[targetNode.level] || 1

    // 선행 개념 찾기: 연결된 노드 중 같거나 낮은 난이도
    const prerequisites = []
    const visited = new Set([nodeId])
    const queue = [...targetNode.connections]

    while (queue.length > 0 && prerequisites.length < 5) {
      const currentId = queue.shift()
      if (visited.has(currentId)) continue
      visited.add(currentId)

      const currentNode = nodes.find(n => n.id === currentId)
      if (!currentNode) continue

      const currentLevel = levelOrder[currentNode.level] || 1

      // 같거나 낮은 난이도의 연결된 개념을 선행 개념으로
      if (currentLevel <= targetLevel) {
        prerequisites.push(currentNode)
      }
    }

    // 난이도 순으로 정렬 (기초 → 중급 → 심화)
    return prerequisites.sort((a, b) =>
      (levelOrder[a.level] || 1) - (levelOrder[b.level] || 1)
    ).slice(0, 5)
  },

  // 퀴즈 모드 관련 액션
  startQuiz: () => {
    set({
      quizMode: true,
      quizScore: { correct: 0, total: 0 },
      quizResult: null
    })
    get().generateQuizQuestion()
  },

  endQuiz: () => {
    set({
      quizMode: false,
      quizQuestion: null,
      quizOptions: [],
      quizAnswer: null,
      quizResult: null,
      selectedQuizOption: null
    })
  },

  setQuizType: (type) => {
    set({ quizType: type, quizResult: null })
    get().generateQuizQuestion()
  },

  generateQuizQuestion: () => {
    const nodes = get().nodes
    const quizType = get().quizType
    const activeLevel = get().activeLevel

    // 난이도 필터 적용
    let filteredNodes = activeLevel
      ? nodes.filter(n => n.level === activeLevel)
      : nodes

    if (filteredNodes.length < 4) filteredNodes = nodes

    // 랜덤 문제 선택
    const shuffled = [...filteredNodes].sort(() => Math.random() - 0.5)
    const question = shuffled[0]
    const wrongAnswers = shuffled.slice(1, 4)

    // 보기 섞기
    const options = [question, ...wrongAnswers].sort(() => Math.random() - 0.5)

    set({
      quizQuestion: question,
      quizOptions: options,
      quizAnswer: question,
      quizResult: null,
      selectedQuizOption: null
    })
  },

  submitQuizAnswer: (selectedId) => {
    const { quizAnswer, quizScore } = get()
    const isCorrect = selectedId === quizAnswer.id

    set({
      selectedQuizOption: selectedId,
      quizResult: isCorrect ? 'correct' : 'wrong',
      quizScore: {
        correct: quizScore.correct + (isCorrect ? 1 : 0),
        total: quizScore.total + 1
      }
    })
  },

  nextQuizQuestion: () => {
    get().generateQuizQuestion()
  },

  getConnectedNodes: (nodeId) => {
    const nodes = get().nodes
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return []
    return nodes.filter(n => node.connections.includes(n.id))
  },

  getConnectionLines: () => {
    const nodes = get().nodes
    const lines = []
    const processed = new Set()

    nodes.forEach(node => {
      node.connections.forEach(targetId => {
        const key = [node.id, targetId].sort().join('-')
        if (!processed.has(key)) {
          const targetNode = nodes.find(n => n.id === targetId)
          if (targetNode) {
            lines.push({
              id: key,
              startId: node.id,
              endId: targetId,
              startColor: node.color,
              endColor: targetNode.color
            })
            processed.add(key)
          }
        }
      })
    })

    return lines
  },

  // Get current node position (for animated nodes)
  getNodePosition: (nodeId) => {
    const node = get().nodes.find(n => n.id === nodeId)
    return node ? node.position : [0, 0, 0]
  }
}))

export default useStore
