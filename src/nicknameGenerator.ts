// あだ名生成ロジック

// シード付き疑似乱数生成器（決定性を保証）
function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

// 名前からシード値を生成
function nameToSeed(name: string, offset: number): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0
  }
  return hash + offset * 7919 // オフセットで別候補を生成
}

// イカサマ（特別な名前の場合の固定あだ名）
const SPECIAL_NAMES: Record<string, string[]> = {
  'えぐしゅぎ': ['伝説のえぐしゅぎ様', 'カリスマえぐ', 'えぐしゅぎ大明神'],
  'あまつき': ['天才あまつき', 'あまつき殿', 'レジェンドあまつき'],
  'おおふぐり': ['おおふぐりちゃん', 'ふぐりん', 'おおふぐりまる'],
}

// 接尾辞リスト
const SUFFIXES = ['っち', 'りん', 'たん', 'ぴー', 'まる', 'にゃん', 'ぽん', 'っぴ', 'みん', 'ちゃま']

// 接頭辞リスト
const PREFIXES = ['おー', 'キング', 'マスター', 'ミスター', 'プリンス', '大', '小', 'ちび', 'デカ', 'スーパー']

// カード表示用の絵文字リスト
const EMOJIS = [
  '🎯', '🔥', '⭐', '💎', '🎪', '🎭', '🎨', '🎵', '🎲', '🎮',
  '🌟', '✨', '💫', '🎉', '🎊', '👑', '🦄', '🐉', '🦊', '🐱',
  '🌈', '🍀', '🌸', '🌺', '🎸', '🚀', '💪', '🏆', '🎩', '🃏',
]

// パターン1: 名前の一部 + 接尾辞
function generateWithSuffix(name: string, rng: () => number): string {
  // 名前の先頭1〜(名前の長さ-1)文字を使う（最低1文字）
  const len = Math.max(1, Math.floor(rng() * Math.min(name.length, 3)) + 1)
  const part = name.slice(0, len)
  const suffix = SUFFIXES[Math.floor(rng() * SUFFIXES.length)]
  return part + suffix
}

// パターン2: 接頭辞 + 名前の一部
function generateWithPrefix(name: string, rng: () => number): string {
  const prefix = PREFIXES[Math.floor(rng() * PREFIXES.length)]
  // 名前の後半部分か全体を使う
  const startIdx = Math.floor(rng() * Math.max(1, name.length - 1))
  const part = name.slice(startIdx)
  return prefix + part
}

// パターン3: 名前のアナグラム・変形
function generateTransformed(name: string, rng: () => number): string {
  const method = Math.floor(rng() * 3)

  if (method === 0) {
    // 文字を並べ替え
    const chars = [...name]
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
    return chars.join('')
  } else if (method === 1) {
    // 名前の一部を繰り返し（例: たなか → たなたな）
    const repeatLen = Math.max(1, Math.floor(rng() * Math.min(name.length, 2)) + 1)
    const part = name.slice(0, repeatLen)
    return part + part
  } else {
    // 逆さ読み
    return [...name].reverse().join('')
  }
}

// 結果の型定義
export interface NicknameResult {
  nickname: string
  emoji: string
}

// メインの生成関数
export function generateNicknames(name: string, seed: number = 0): NicknameResult[] {
  // イカサマチェック
  const specialNicknames = SPECIAL_NAMES[name]
  if (specialNicknames && seed === 0) {
    const emojiRng = seededRandom(nameToSeed(name, 100))
    return specialNicknames.map((nickname) => ({
      nickname,
      emoji: EMOJIS[Math.floor(emojiRng() * EMOJIS.length)],
    }))
  }

  const rng = seededRandom(nameToSeed(name, seed))

  // 3つのパターンからそれぞれ1つずつ生成
  const generators = [generateWithSuffix, generateWithPrefix, generateTransformed]

  // パターンの順番をシャッフル
  for (let i = generators.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[generators[i], generators[j]] = [generators[j], generators[i]]
  }

  const nicknames: NicknameResult[] = generators.map((generator) => {
    const nickname = generator(name, rng)
    const emoji = EMOJIS[Math.floor(rng() * EMOJIS.length)]
    return { nickname, emoji }
  })

  return nicknames
}
