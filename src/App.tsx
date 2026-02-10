import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dices, ArrowLeft, Sparkles } from 'lucide-react'
import { generateNicknames } from './nicknameGenerator'
import type { NicknameResult } from './nicknameGenerator'
import NicknameCard from './NicknameCard'
import SlotAnimation from './SlotAnimation'
import Toast from './Toast'

// localStorageのキー
const STORAGE_KEY = 'nickname-gen-name'

// 画面の状態
type Screen = 'input' | 'generating' | 'result'

export default function App() {
  const [name, setName] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  })
  const [screen, setScreen] = useState<Screen>('input')
  const [nicknames, setNicknames] = useState<NicknameResult[]>([])
  const [seed, setSeed] = useState(0)
  const [toast, setToast] = useState({ message: '', visible: false })

  // 名前をlocalStorageに保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, name)
  }, [name])

  // トースト表示
  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true })
    setTimeout(() => setToast({ message: '', visible: false }), 2000)
  }, [])

  // あだ名生成開始
  const handleGenerate = useCallback(() => {
    if (!name.trim()) return
    setSeed(0)
    setScreen('generating')
  }, [name])

  // アニメーション完了後に結果を表示
  const handleAnimationComplete = useCallback(() => {
    const results = generateNicknames(name.trim(), seed)
    setNicknames(results)
    setScreen('result')
  }, [name, seed])

  // リロール
  const handleReroll = useCallback(() => {
    const newSeed = seed + 1
    setSeed(newSeed)
    const results = generateNicknames(name.trim(), newSeed)
    setNicknames(results)
  }, [name, seed])

  // 入力画面に戻る
  const handleBack = useCallback(() => {
    setScreen('input')
    setSeed(0)
  }, [])

  // コピー
  const handleCopy = useCallback(
    (text: string) => {
      navigator.clipboard.writeText(text).then(() => {
        showToast('コピーしました！')
      })
    },
    [showToast],
  )

  // シェア
  const handleShare = useCallback(
    (nickname: string, originalName: string) => {
      const shareText = `${originalName}のあだ名は「${nickname}」に決定！ #えぐしゅぎラボ #あだ名メーカー`

      if (navigator.share) {
        navigator.share({ text: shareText }).catch(() => {
          // ユーザーがキャンセルした場合は何もしない
        })
      } else {
        // Web Share API非対応の場合はクリップボードにコピー
        navigator.clipboard.writeText(shareText).then(() => {
          showToast('シェアテキストをコピーしました！')
        })
      }
    },
    [showToast],
  )

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-8">
      {/* ヘッダー */}
      <motion.header
        className="mb-8 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1
          className="text-2xl font-black tracking-tight"
          style={{ color: 'var(--color-primary)' }}
        >
          あだ名ジェネレーター
        </h1>
        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--color-text-muted)' }}
        >
          名前を入力して、あなただけのあだ名を発見しよう
        </p>
      </motion.header>

      {/* メインコンテンツ */}
      <div className="flex flex-1 flex-col justify-center">
        <AnimatePresence mode="wait">
          {/* 入力画面 */}
          {screen === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-6"
            >
              <div>
                <label
                  htmlFor="name-input"
                  className="mb-2 block text-sm font-bold"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  名前を入力
                </label>
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerate()
                  }}
                  maxLength={10}
                  placeholder="例: たなか"
                  className="w-full rounded-xl px-4 py-4 text-lg font-bold outline-none transition-all focus:ring-2"
                  style={{
                    background: 'var(--color-surface)',
                    color: 'var(--color-text)',
                    border: '2px solid rgba(245, 158, 11, 0.2)',
                    // @ts-expect-error CSS変数によるフォーカスリング色指定
                    '--tw-ring-color': 'var(--color-primary)',
                  }}
                  autoFocus
                />
                <p
                  className="mt-1 text-right text-xs"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {name.length}/10
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!name.trim()}
                className="flex items-center justify-center gap-2 rounded-xl py-4 text-lg font-black transition-all disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background: name.trim()
                    ? 'var(--color-primary)'
                    : 'var(--color-surface)',
                  color: name.trim() ? '#000' : 'var(--color-text-muted)',
                }}
              >
                <Sparkles size={20} />
                あだ名を生成
              </button>
            </motion.div>
          )}

          {/* 生成アニメーション */}
          {screen === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center"
            >
              <SlotAnimation onComplete={handleAnimationComplete} />
            </motion.div>
          )}

          {/* 結果画面 */}
          {screen === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-4"
            >
              <p
                className="text-center text-sm font-bold"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <span style={{ color: 'var(--color-primary)' }}>
                  {name.trim()}
                </span>
                さんのあだ名候補
              </p>

              {/* あだ名カード */}
              <div className="flex flex-col gap-3">
                {nicknames.map((result, i) => (
                  <NicknameCard
                    key={`${seed}-${i}`}
                    result={result}
                    originalName={name.trim()}
                    index={i}
                    onCopy={handleCopy}
                    onShare={handleShare}
                  />
                ))}
              </div>

              {/* アクションボタン */}
              <div className="mt-4 flex flex-col gap-3">
                <button
                  onClick={handleReroll}
                  className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-black transition-all"
                  style={{
                    background: 'var(--color-primary)',
                    color: '#000',
                  }}
                >
                  <Dices size={18} />
                  リロール
                </button>
                <button
                  onClick={handleBack}
                  className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all"
                  style={{
                    background: 'var(--color-surface)',
                    color: 'var(--color-text-muted)',
                    border: '1px solid rgba(163, 163, 163, 0.2)',
                  }}
                >
                  <ArrowLeft size={16} />
                  別の名前で試す
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* フッター */}
      <footer
        className="mt-8 text-center text-xs"
        style={{ color: 'var(--color-text-muted)' }}
      >
        えぐしゅぎラボ
      </footer>

      {/* トースト */}
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
