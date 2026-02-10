import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

// スロットマシン風の文字回転アニメーション
const SLOT_CHARS = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'

interface SlotAnimationProps {
  onComplete: () => void
}

export default function SlotAnimation({ onComplete }: SlotAnimationProps) {
  const [displayChars, setDisplayChars] = useState<string[]>(['あ', 'だ', '名'])
  const [phase, setPhase] = useState<'spinning' | 'done'>('spinning')

  useEffect(() => {
    // 回転フェーズ: 50msごとにランダム文字を表示
    const interval = setInterval(() => {
      setDisplayChars([
        SLOT_CHARS[Math.floor(Math.random() * SLOT_CHARS.length)],
        SLOT_CHARS[Math.floor(Math.random() * SLOT_CHARS.length)],
        SLOT_CHARS[Math.floor(Math.random() * SLOT_CHARS.length)],
      ])
    }, 50)

    // 1.5秒後に停止
    const timeout = setTimeout(() => {
      clearInterval(interval)
      setPhase('done')
      // フェードアウト後にコールバック
      setTimeout(onComplete, 400)
    }, 1500)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [onComplete])

  return (
    <motion.div
      className="flex flex-col items-center justify-center gap-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'done' ? 0 : 1 }}
      transition={{ duration: 0.3 }}
    >
      <p
        className="text-sm font-bold tracking-widest"
        style={{ color: 'var(--color-text-muted)' }}
      >
        あだ名を生成中...
      </p>
      <div className="flex gap-3">
        {displayChars.map((char, i) => (
          <motion.div
            key={i}
            className="flex h-20 w-20 items-center justify-center rounded-xl text-3xl font-black"
            style={{
              background: 'var(--color-surface)',
              border: '2px solid var(--color-primary)',
              color: 'var(--color-primary)',
            }}
            animate={{ rotateX: [0, 360] }}
            transition={{
              duration: 0.15,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 0.05,
            }}
          >
            {char}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
