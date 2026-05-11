'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import { useWallet } from '@solana/wallet-adapter-react'
import type { ChatMessage, QuoteSummary, StoredMessage } from '@/types'

export function useChat(initialConversationId?: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId ?? null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { address: evmAddress } = useAccount()
  const { publicKey } = useWallet()

  async function sendMessage(text: string): Promise<QuoteSummary | null> {
    const userMessage: ChatMessage = { role: 'user', content: text }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationId,
          fromAddress: evmAddress ?? publicKey?.toString(),
          toAddress: publicKey?.toString() ?? evmAddress,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Chat request failed')
      }

      const data: { message: string; quote: QuoteSummary | null; conversationId: string } =
        await res.json()

      if (data.conversationId && !conversationId) {
        setConversationId(data.conversationId)
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.message,
        quote: data.quote ?? undefined,
      }
      setMessages((prev) => [...prev, assistantMessage])
      return data.quote
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  function loadStoredMessages(stored: StoredMessage[]) {
    setMessages(
      stored.map((m) => ({
        role: m.role,
        content: m.content,
        quote: m.quote_data ?? undefined,
      }))
    )
  }

  function clearMessages() {
    setMessages([])
    setConversationId(null)
    setError(null)
  }

  return { messages, conversationId, isLoading, error, sendMessage, clearMessages, loadStoredMessages }
}
