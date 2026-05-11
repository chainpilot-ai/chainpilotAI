'use client'

import type { Transaction } from '@/types'

interface Props {
  transactions: Transaction[]
}

const statusIcon: Record<string, string> = {
  pending: '⏳',
  done: '✅',
  failed: '❌',
}

function shortHash(hash: string) {
  return `${hash.slice(0, 6)}…${hash.slice(-4)}`
}

export function TransactionList({ transactions }: Props) {
  if (transactions.length === 0) return null

  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 pt-2 pb-1 text-xs text-[#6b6b6b] uppercase tracking-wider">Transactions</p>
      {transactions.map((tx) => (
        <div
          key={tx.id}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#afafaf]"
        >
          <span className="text-xs leading-none">{statusIcon[tx.status] ?? '•'}</span>
          <span className="truncate flex-1 leading-snug">
            {tx.from_token} → {tx.to_token}
          </span>
          <span className="text-xs text-[#6b6b6b] shrink-0 font-mono">
            {shortHash(tx.tx_hash)}
          </span>
        </div>
      ))}
    </div>
  )
}
