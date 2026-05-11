'use client'

import { useState, useEffect, useRef } from 'react'
import type { StatusResult } from '@/types'

const TERMINAL = new Set(['DONE', 'FAILED'])
const POLL_INTERVAL_MS = 5000

export function useStatusPoller(
  txHash: string | null,
  bridge: string,
  fromChainId: number | string,
  toChainId: number | string
) {
  const [status, setStatus] = useState<StatusResult | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (!txHash) {
      setStatus(null)
      return
    }

    let cancelled = false

    async function poll() {
      try {
        const params = new URLSearchParams({
          txHash: txHash!,
          bridge,
          fromChain: String(fromChainId),
          toChain: String(toChainId),
        })
        const res = await fetch(`/api/status?${params}`)
        const data: StatusResult = await res.json()

        if (!cancelled) {
          setStatus(data)
          if (!TERMINAL.has(data.status)) {
            timerRef.current = setTimeout(poll, POLL_INTERVAL_MS)
          }
        }
      } catch {
        if (!cancelled) {
          timerRef.current = setTimeout(poll, POLL_INTERVAL_MS)
        }
      }
    }

    poll()

    return () => {
      cancelled = true
      clearTimeout(timerRef.current)
    }
  }, [txHash, bridge, fromChainId, toChainId])

  return status
}

export function statusLabel(status: StatusResult | null): string {
  if (!status) return ''
  const s = status.substatus ?? status.status
  const labels: Record<string, string> = {
    NOT_FOUND: 'Looking up transaction...',
    PENDING: 'Transaction pending...',
    WAIT_SOURCE_CONFIRMATIONS: 'Waiting for source chain confirmation...',
    WAIT_DESTINATION_TRANSACTION: 'Bridge processing, destination tx pending...',
    BRIDGE_NOT_AVAILABLE: 'Bridge temporarily unavailable, retrying...',
    DONE: 'Complete!',
    COMPLETED: 'Transfer complete!',
    PARTIAL: 'Partial fill — bridged token received in wallet',
    REFUNDED: 'Refunded to source wallet',
    FAILED: 'Transaction failed',
    SLIPPAGE_EXCEEDED: 'Failed: slippage exceeded — try again with higher slippage',
    OUT_OF_GAS: 'Failed: out of gas',
    INSUFFICIENT_ALLOWANCE: 'Failed: token approval issue',
    EXPIRED: 'Failed: transaction expired',
  }
  return labels[s] ?? s
}
