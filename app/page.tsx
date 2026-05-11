'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { ChatInput } from '@/components/chat/ChatInput'
import { ChatMessage } from '@/components/chat/ChatMessage'
import { QuoteCard } from '@/components/quote/QuoteCard'
import { StatusTracker } from '@/components/status/StatusTracker'
import { WalletButton } from '@/components/wallet/WalletButton'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { useChat } from '@/hooks/useChat'
import { useExecuteTx } from '@/hooks/useExecuteTx'
import { useStatusPoller } from '@/hooks/useStatusPoller'
import { useConversations } from '@/hooks/useConversations'
import { useTransactions } from '@/hooks/useTransactions'
import type { QuoteSummary } from '@/types'

type AppState = 'idle' | 'loading' | 'quoted' | 'executing' | 'polling' | 'done' | 'error'

const EXAMPLES = [
  'Swap 100 USDC from Arbitrum to SOL',
  'Bridge 0.1 ETH from Ethereum to Base',
  'Swap 50 USDC from Base to MATIC on Polygon',
]

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle')
  const [activeQuote, setActiveQuote] = useState<QuoteSummary | null>(null)
  const [txHash, setTxHash] = useState<string | null>(null)
  const [bridge, setBridge] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTxId, setActiveTxId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const convHook = useConversations()
  const txHook = useTransactions()

  const chat = useChat(convHook.activeId)

  const { execute, isExecuting, error: txError } = useExecuteTx({
    onSuccess: async (hash, quote) => {
      const savedId = await txHook.saveTransaction(quote, hash, chat.conversationId)
      setActiveTxId(savedId)
      await txHook.fetchTransactions()
    },
  })

  const status = useStatusPoller(
    appState === 'polling' ? txHash : null,
    bridge,
    activeQuote?.fromChainId ?? 1,
    activeQuote?.toChainId ?? 1
  )

  useEffect(() => {
    convHook.fetchConversations()
    txHook.fetchTransactions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chat.messages, appState])

  useEffect(() => {
    if (status?.status === 'DONE' || status?.status === 'FAILED') {
      const next = status.status === 'DONE' ? 'done' : 'error'
      setAppState(next)
      if (activeTxId) {
        txHook.updateTransactionStatus(activeTxId, next === 'done' ? 'done' : 'failed')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const handleSelectConversation = useCallback(
    async (id: string) => {
      convHook.switchConversation(id)
      setAppState('idle')
      setActiveQuote(null)
      setTxHash(null)
      const stored = await convHook.loadMessages(id)
      chat.clearMessages()
      chat.loadStoredMessages(stored)
      setSidebarOpen(false)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [convHook]
  )

  const handleNewConversation = useCallback(() => {
    convHook.newConversation()
    chat.clearMessages()
    setAppState('idle')
    setActiveQuote(null)
    setTxHash(null)
    setSidebarOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSend(text: string) {
    setAppState('loading')
    setActiveQuote(null)

    if (text.trim().toUpperCase() === 'ACTION:CONFIRM' && activeQuote) {
      await handleConfirm()
      return
    }
    if (text.trim().toUpperCase() === 'ACTION:CANCEL') {
      handleCancel()
      return
    }

    const quote = await chat.sendMessage(text)

    if (chat.conversationId && !convHook.activeId) {
      convHook.setActiveId(chat.conversationId)
      await convHook.fetchConversations()
    }

    const lastMsg = chat.messages[chat.messages.length - 1]
    if (lastMsg?.content === 'ACTION:CONFIRM' && activeQuote) {
      await handleConfirm()
      return
    }
    if (lastMsg?.content === 'ACTION:CANCEL') {
      handleCancel()
      return
    }

    if (quote) {
      setActiveQuote(quote)
      setAppState('quoted')
    } else {
      setAppState('idle')
    }
  }

  async function handleConfirm() {
    if (!activeQuote) return
    setAppState('executing')
    const hash = await execute(activeQuote)
    if (hash) {
      setTxHash(hash)
      setBridge(activeQuote.bridgeUsed)
      setAppState('polling')
    } else {
      setAppState('error')
    }
  }

  function handleCancel() {
    setActiveQuote(null)
    setAppState('idle')
  }

  const isDisabled =
    appState === 'loading' || appState === 'executing' || appState === 'polling'

  return (
    <div className="flex h-screen bg-[#000000] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        conversations={convHook.conversations}
        transactions={txHook.transactions}
        activeConversationId={convHook.activeId}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={convHook.deleteConversation}
        onNewConversation={handleNewConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main chat panel */}
      <div className="flex flex-col flex-1 min-w-0 h-full">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-[#2a2a2a] shrink-0">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-[#afafaf] hover:text-white p-1"
            aria-label="Open sidebar"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-sm text-[#afafaf] truncate">
              {convHook.activeId
                ? (convHook.conversations.find((c) => c.id === convHook.activeId)?.title ?? 'Chat')
                : 'New chat'}
            </p>
          </div>

          <WalletButton />
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-2xl mx-auto space-y-3">
            {chat.messages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
                <p className="text-2xl font-medium text-white">What would you like to do?</p>
                <p className="text-sm text-[#6b6b6b] max-w-xs">
                  Swap or bridge tokens across chains using plain English.
                </p>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  {EXAMPLES.map((example) => (
                    <button
                      key={example}
                      onClick={() => handleSend(example)}
                      disabled={isDisabled}
                      className="text-xs px-3 py-1.5 rounded-full border border-[#2a2a2a] text-[#afafaf] hover:border-[#444] hover:text-white transition-colors disabled:opacity-40"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chat.messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}

            {chat.isLoading && (
              <div className="flex justify-start">
                <div className="bg-[#111111] rounded-2xl rounded-bl-sm px-4 py-3 text-[#afafaf] text-sm">
                  <span className="animate-pulse">ChainPilot is thinking…</span>
                </div>
              </div>
            )}

            {activeQuote && appState === 'quoted' && (
              <div className="my-2">
                <QuoteCard
                  quote={activeQuote}
                  onConfirm={handleConfirm}
                  onCancel={handleCancel}
                  isExecuting={isExecuting}
                />
              </div>
            )}

            {(appState === 'polling' || appState === 'done' || appState === 'error') && (
              <StatusTracker
                status={status}
                txHash={txHash}
                fromChainId={activeQuote?.fromChainId ?? 1}
                toChainId={activeQuote?.toChainId ?? 1}
              />
            )}

            {(chat.error || txError) && (
              <div className="rounded-xl bg-red-950/40 border border-red-900/60 px-4 py-3 text-sm text-red-400">
                {chat.error ?? txError}
              </div>
            )}

            <div ref={scrollRef} />
          </div>
        </div>

        {/* Input */}
        <div className="shrink-0 px-4 py-3 border-t border-[#2a2a2a]">
          <div className="max-w-2xl mx-auto">
            <ChatInput onSubmit={handleSend} disabled={isDisabled} />
            <p className="text-xs text-[#6b6b6b] text-center mt-2">
              Powered by LI.FI · Non-custodial · Your keys never leave your wallet
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
