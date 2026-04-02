const fs = require('fs');
const path = require('path');

const glossaryPath = path.join(__dirname, '../src/data/glossary.json');
const data = JSON.parse(fs.readFileSync(glossaryPath, 'utf-8'));

// 난이도 매핑: 기초, 중급, 심화
const levelMap = {
  // 핵심 개념 - 대부분 기초
  'ai': '기초', 'ml': '기초', 'dl': '기초', 'nlp': '기초',
  'supervised': '기초', 'unsupervised': '기초', 'reinforcement': '중급',
  'multimodal': '중급', 'generative-ai': '기초', 'reasoning': '중급',
  'overfitting': '기초', 'underfitting': '기초', 'bias-variance': '중급',
  'agi': '심화', 'narrow-ai': '기초', 'superintelligence': '심화',

  // 모델 - 알면 좋은 것들
  'llm': '기초', 'gpt': '기초', 'claude': '기초', 'bert': '중급',
  'gemini': '기초', 'llama': '중급', 'mistral': '중급',
  'clip': '심화', 'stable-diffusion': '중급', 'dall-e': '중급', 'midjourney': '기초',
  'whisper': '중급', 'sam': '심화', 'yolo': '심화', 'alphafold': '심화',
  'gpt-4v': '중급',

  // 아키텍처 - 대부분 중급~심화
  'transformer': '중급', 'attention': '중급', 'context-window': '기초',
  'neural-network': '기초', 'cnn': '중급', 'rnn': '중급', 'lstm': '심화', 'gru': '심화',
  'gan': '심화', 'diffusion': '심화', 'vae': '심화', 'autoencoder': '심화',
  'encoder': '중급', 'decoder': '중급', 'mha': '심화',
  'positional-encoding': '심화', 'rope': '심화', 'moe': '심화', 'sparse': '심화',
  'activation': '중급', 'gelu': '심화', 'relu': '중급', 'normalization': '심화',
  'kv-cache': '심화', 'latent-space': '심화', 'perceptron': '기초',

  // 데이터
  'token': '기초', 'tokenizer': '중급', 'embedding': '중급',
  'chunk': '중급', 'bpe': '심화',

  // 기법 - 실무적
  'rag': '중급', 'prompt': '기초', 'cot': '중급', 'fine-tuning': '중급',
  'lora': '심화', 'rlhf': '심화', 'peft': '심화',
  'few-shot': '중급', 'zero-shot': '중급', 'in-context-learning': '중급',
  'transfer-learning': '중급', 'pretrain': '중급', 'ssl': '심화',
  'mlm': '심화', 'contrastive-learning': '심화',
  'semantic-search': '중급', 'tool-use': '중급',
  'quantization': '심화', 'qlora': '심화', 'optimization': '심화',
  'pruning': '심화', 'distillation': '심화', 'dropout': '중급',
  'regularization': '중급', 'validation': '기초', 'cross-validation': '중급',
  'hyperparameter': '중급', 'learning-rate': '중급', 'optimizer': '심화',
  'adam': '심화', 'adamw': '심화', 'gradient-descent': '중급', 'backprop': '중급',
  'loss-function': '중급', 'cross-entropy': '심화',
  'system-prompt': '기초', 'temperature': '중급', 'top-p': '심화', 'top-k': '심화',
  'sampling': '심화', 'beam-search': '심화', 'decoding': '심화',
  'sft': '심화', 'instruction-tuning': '심화', 'dpo': '심화', 'ppo': '심화',
  'reward-model': '심화', 'grounding': '중급', 'tot': '심화', 'adapter': '심화',
  'word2vec': '중급', 'k-means': '중급', 'dimensionality-reduction': '심화',
  'pca': '심화', 'linear-regression': '기초', 'logistic-regression': '기초', 'sparsity': '심화',

  // 인프라
  'vector-db': '중급', 'mcp': '중급', 'api': '기초',
  'inference': '중급', 'training': '중급', 'gpu': '기초', 'cuda': '심화', 'tpu': '심화',
  'huggingface': '중급', 'transformers-lib': '중급', 'pytorch': '중급', 'tensorflow': '중급',
  'keras': '중급', 'langchain': '중급', 'llamaindex': '중급', 'open-source': '기초', 'faiss': '심화',

  // 응용
  'agent': '중급', 'chatgpt': '기초', 'classification': '기초', 'regression': '기초',
  'clustering': '중급', 'computer-vision': '중급', 'object-detection': '심화',
  'image-segmentation': '심화', 'code-generation': '중급', 'copilot': '기초',
  'multi-agent': '심화', 'swarm': '심화', 'ner': '심화', 'sentiment': '중급',
  'information-extraction': '심화', 'summarization': '중급', 'translation': '중급',
  'speech-to-text': '중급', 'text-to-speech': '중급', 'scientific-ai': '심화',
  'robotics': '심화', 'autonomous-driving': '심화',

  // 안전
  'alignment': '중급', 'safety': '중급', 'hallucination': '기초',
  'constitutional-ai': '심화', 'red-teaming': '심화', 'jailbreak': '중급',
  'prompt-injection': '중급', 'interpretability': '심화', 'xai': '심화',

  // 평가
  'perplexity': '심화', 'evaluation': '중급', 'accuracy': '기초',
  'f1-score': '중급', 'precision-recall': '중급', 'benchmark': '중급',
  'mmlu': '심화', 'humaneval': '심화',

  // 기업/조직
  'openai': '기초', 'anthropic': '기초', 'google-ai': '기초', 'meta-ai': '기초', 'nvidia': '기초',
};

// 태그 매핑
const tagMap = {
  // 필수 - 반드시 알아야 할 개념
  'ai': ['필수'], 'ml': ['필수'], 'dl': ['필수'], 'llm': ['필수', '최신'],
  'prompt': ['필수', '실무'], 'token': ['필수'], 'neural-network': ['필수'],
  'supervised': ['필수'], 'unsupervised': ['필수'], 'hallucination': ['필수', '실무'],

  // 실무 - 현업에서 많이 사용
  'rag': ['실무', '최신'], 'fine-tuning': ['실무'], 'api': ['실무'],
  'embedding': ['실무'], 'vector-db': ['실무', '최신'], 'langchain': ['실무', '최신'],
  'huggingface': ['실무'], 'chatgpt': ['실무', '최신'], 'agent': ['실무', '최신'],
  'system-prompt': ['실무'], 'prompt-injection': ['실무', '보안'],
  'inference': ['실무'], 'gpu': ['실무'], 'quantization': ['실무', '최적화'],

  // 최신 - 최근 트렌드
  'transformer': ['핵심', '최신'], 'mcp': ['최신'], 'tool-use': ['최신'],
  'multimodal': ['최신'], 'gpt': ['최신'], 'claude': ['최신'], 'gemini': ['최신'],
  'stable-diffusion': ['최신', '생성'], 'diffusion': ['최신', '생성'],
  'cot': ['최신', '실무'], 'lora': ['최신', '실무'], 'qlora': ['최신', '실무'],
  'dpo': ['최신'], 'moe': ['최신'], 'multi-agent': ['최신'],

  // 이론 - 학술적/깊은 이해 필요
  'attention': ['핵심', '이론'], 'backprop': ['이론'], 'gradient-descent': ['이론'],
  'loss-function': ['이론'], 'optimizer': ['이론'], 'activation': ['이론'],
  'normalization': ['이론'], 'regularization': ['이론'], 'bias-variance': ['이론'],
  'cross-entropy': ['이론'], 'perplexity': ['이론'], 'latent-space': ['이론'],

  // 생성 AI 관련
  'generative-ai': ['최신', '생성'], 'gan': ['생성'], 'vae': ['생성'],
  'dall-e': ['생성', '최신'], 'midjourney': ['생성', '최신'], 'autoencoder': ['생성'],

  // 안전/보안
  'alignment': ['안전'], 'safety': ['안전'], 'constitutional-ai': ['안전'],
  'red-teaming': ['안전', '보안'], 'jailbreak': ['안전', '보안'],
  'interpretability': ['안전'], 'xai': ['안전'],

  // 최적화
  'pruning': ['최적화'], 'distillation': ['최적화'], 'kv-cache': ['최적화'],
  'sparsity': ['최적화'], 'sparse': ['최적화'],
};

// 기본 태그 생성 함수
function getDefaultTags(node) {
  const tags = [];

  // 카테고리 기반 기본 태그
  if (node.category === '핵심 개념') tags.push('핵심');
  if (node.category === '모델') tags.push('모델');
  if (node.category === '아키텍처') tags.push('아키텍처');
  if (node.category === '기법') tags.push('기법');
  if (node.category === '인프라') tags.push('인프라');
  if (node.category === '응용') tags.push('응용');
  if (node.category === '안전') tags.push('안전');
  if (node.category === '평가') tags.push('평가');
  if (node.category === '데이터') tags.push('데이터');
  if (node.category === '기업/조직') tags.push('기업');

  return tags;
}

// 노드 업데이트
data.nodes = data.nodes.map(node => {
  // 난이도 설정 (기본값: 중급)
  const level = levelMap[node.id] || '중급';

  // 태그 설정
  const customTags = tagMap[node.id] || [];
  const defaultTags = getDefaultTags(node);
  const tags = [...new Set([...customTags, ...defaultTags])];

  return {
    ...node,
    level,
    tags
  };
});

// 저장
fs.writeFileSync(glossaryPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Updated', data.nodes.length, 'nodes with level and tags');

// 통계 출력
const levelStats = data.nodes.reduce((acc, n) => {
  acc[n.level] = (acc[n.level] || 0) + 1;
  return acc;
}, {});
console.log('Level stats:', levelStats);
