'use client'

import { useState, useCallback } from 'react'
import type { Conversation, StoredMessage } from '@/types'

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/conversations')
      if (!res.ok) return
      const data: Conversation[] = await res.json()
      setConversations(data)
    } catch {
      // silent — sidebar is non-critical
    }
  }, [])

  async function loadMessages(id: string): Promise<StoredMessage[]> {
    try {
      const res = await fetch(`/api/conversations/${id}`)
      if (!res.ok) return []
      return await res.json()
    } catch {
      return []
    }
  }

  async function deleteConversation(id: string) {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' })
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeId === id) setActiveId(null)
    } catch {
      // silent
    }
  }

  function newConversation() {
    setActiveId(null)
  }

  function switchConversation(id: string) {
    setIsLoading(true)
    setActiveId(id)
    setIsLoading(false)
  }

  return {
    conversations,
    activeId,
    isLoading,
    fetchConversations,
    loadMessages,
    deleteConversation,
    newConversation,
    switchConversation,
    setActiveId,
  }
}
