'use client'

import { AuthButton } from '@/components/auth/AuthButton'
import { ConversationList } from './ConversationList'
import { TransactionList } from './TransactionList'
import type { Conversation, Transaction } from '@/types'

interface Props {
  conversations: Conversation[]
  transactions: Transaction[]
  activeConversationId: string | null
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  onNewConversation: () => void
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({
  conversations,
  transactions,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onNewConversation,
  isOpen,
  onClose,
}: Props) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-[260px] z-30
          bg-[#000000] border-r border-[#2a2a2a]
          flex flex-col
          transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-[#2a2a2a]">
          <span className="text-white font-medium text-sm">ChainPilot</span>
          <span className="text-[#6b6b6b] text-xs">AI DeFi Copilot</span>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto py-2 px-2">
          <ConversationList
            conversations={conversations}
            activeId={activeConversationId}
            onSelect={onSelectConversation}
            onDelete={onDeleteConversation}
            onNew={onNewConversation}
          />
          <TransactionList transactions={transactions} />
        </div>

        {/* User avatar at bottom */}
        <div className="px-4 py-3 border-t border-[#2a2a2a] flex items-center gap-2">
          <AuthButton />
          <span className="text-xs text-[#6b6b6b]">Account</span>
        </div>
      </aside>
    </>
  )
}
