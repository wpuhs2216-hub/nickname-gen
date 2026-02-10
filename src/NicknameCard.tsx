import { motion } from 'framer-motion'
import { Copy, Share2 } from 'lucide-react'
import type { NicknameResult } from './nicknameGenerator'

interface NicknameCardProps {
  result: NicknameResult
  originalName: string
  index: number
  onCopy: (text: string) => void
  onShare: (nickname: string, originalName: string) => void
}

export default function NicknameCard({
  result,
  originalName,
  index,
  onCopy,
  onShare,
}: NicknameCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.4,
        delay: index * 0.15,
        ease: 'easeOut',
      }}
      className="relative rounded-2xl p-5"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
      }}
    >
      {/* 絵文字アイコン */}
      <div className="mb-2 text-3xl">{result.emoji}</div>

      {/* あだ名 */}
      <h3
        className="mb-4 text-2xl font-black"
        style={{ color: 'var(--color-primary)' }}
      >
        {result.nickname}
      </h3>

      {/* アクションボタン */}
      <div className="flex gap-2">
        <button
          onClick={() => onCopy(result.nickname)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors"
          style={{
            background: 'rgba(245, 158, 11, 0.15)',
            color: 'var(--color-primary)',
          }}
        >
          <Copy size={14} />
          コピー
        </button>
        <button
          onClick={() => onShare(result.nickname, originalName)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors"
          style={{
            background: 'rgba(234, 179, 8, 0.15)',
            color: 'var(--color-accent)',
          }}
        >
          <Share2 size={14} />
          シェア
        </button>
      </div>
    </motion.div>
  )
}
