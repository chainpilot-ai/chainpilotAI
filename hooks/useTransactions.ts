'use client'

import { useState, useCallback } from 'react'
import type { Transaction, QuoteSummary } from '@/types'

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await fetch('/api/transactions')
      if (!res.ok) return
      const data: Transaction[] = await res.json()
      setTransactions(data)
    } catch {
      // silent
    }
  }, [])

  async function saveTransaction(
    quote: QuoteSummary,
    txHash: string,
    conversationId: string | null
  ): Promise<string | null> {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          txHash,
          fromChain: String(quote.fromChainId),
          toChain: String(quote.toChainId),
          fromToken: quote.fromToken,
          toToken: quote.toToken,
          fromAmount: quote.fromAmount,
          toAmount: quote.toAmount,
          bridge: quote.bridgeUsed,
          status: 'pending',
          conversationId,
        }),
      })
      if (!res.ok) return null
      const data = await res.json()
      await fetchTransactions()
      return data.id
    } catch {
      return null
    }
  }

  async function updateTransactionStatus(id: string, status: 'pending' | 'done' | 'failed') {
    try {
      await fetch('/api/transactions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      )
    } catch {
      // silent
    }
  }

  return { transactions, fetchTransactions, saveTransaction, updateTransactionStatus }
}
