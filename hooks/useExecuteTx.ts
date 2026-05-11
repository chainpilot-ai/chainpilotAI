'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import type { QuoteSummary } from '@/types'
import { executeEvmTransaction } from '@/lib/lifi/evm'
import { executeSolanaTransaction } from '@/lib/lifi/solana'
import type { Address } from 'viem'

interface UseExecuteTxOptions {
  onSuccess?: (txHash: string, quote: QuoteSummary) => void
}

export function useExecuteTx(options: UseExecuteTxOptions = {}) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { address: evmAddress } = useAccount()

  async function execute(quote: QuoteSummary): Promise<string | null> {
    setIsExecuting(true)
    setError(null)

    try {
      let txHash: string

      if (quote.isSolana) {
        txHash = await executeSolanaTransaction(quote)
      } else {
        if (!evmAddress) throw new Error('Connect your MetaMask wallet first.')
        txHash = await executeEvmTransaction(quote, evmAddress as Address)
      }

      options.onSuccess?.(txHash, quote)
      return txHash
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Transaction failed'
      setError(message)
      return null
    } finally {
      setIsExecuting(false)
    }
  }

  return { execute, isExecuting, error }
}
