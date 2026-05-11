'use client'

import type { Conversation } from '@/types'

interface Props {
  conversations: Conversation[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onNew: () => void
}

export function ConversationList({ conversations, activeId, onSelect, onDelete, onNew }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={onNew}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-[#afafaf] hover:bg-[#111111] hover:text-white transition-colors text-left"
      >
        <span className="text-base leading-none">+</span>
        <span>New chat</span>
      </button>

      {conversations.length > 0 && (
        <>
          <p className="px-3 pt-2 pb-1 text-xs text-[#6b6b6b] uppercase tracking-wider">Chats</p>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                activeId === conv.id
                  ? 'bg-[#111111] text-white'
                  : 'text-[#afafaf] hover:bg-[#111111] hover:text-white'
              }`}
              onClick={() => onSelect(conv.id)}
            >
              <span className="text-sm truncate flex-1 leading-snug">
                {conv.title ?? 'Untitled'}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(conv.id)
                }}
                className="opacity-0 group-hover:opacity-100 text-[#6b6b6b] hover:text-[#afafaf] ml-2 text-xs shrink-0 transition-opacity"
                aria-label="Delete"
              >
                ✕
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
