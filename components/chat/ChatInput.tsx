'use client'

import { useState, useRef, KeyboardEvent } from 'react'

interface Props {
  onSubmit: (text: string) => void
  disabled: boolean
}

export function ChatInput({ onSubmit, disabled }: Props) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSubmit(trimmed)
    setValue('')
    textareaRef.current?.focus()
  }

  return (
    <div className="flex gap-2 items-end border border-zinc-700 rounded-xl bg-zinc-900 p-3">
      <textarea
        ref={textareaRef}
        className="flex-1 bg-transparent text-white placeholder-zinc-500 resize-none outline-none text-sm leading-relaxed max-h-32"
        rows={1}
        placeholder="Swap 100 USDC from Arbitrum to SOL on Solana..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button
        onClick={submit}
        disabled={disabled || !value.trim()}
        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
      >
        {disabled ? '...' : 'Send'}
      </button>
    </div>
  )
}
