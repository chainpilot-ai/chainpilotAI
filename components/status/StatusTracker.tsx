import type { StatusResult } from '@/types'
import { statusLabel } from '@/hooks/useStatusPoller'
import clsx from 'clsx'

interface Props {
  status: StatusResult | null
  txHash: string | null
  fromChainId: number | string
  toChainId: number | string
}

const SOLANA_CHAIN_ID = '1151111081099710'

function explorerUrl(hash: string, chainId: number | string): string {
  const id = String(chainId)
  if (id === SOLANA_CHAIN_ID) return `https://solscan.io/tx/${hash}`
  if (id === '1') return `https://etherscan.io/tx/${hash}`
  if (id === '42161') return `https://arbiscan.io/tx/${hash}`
  if (id === '8453') return `https://basescan.org/tx/${hash}`
  if (id === '137') return `https://polygonscan.com/tx/${hash}`
  return `https://explorer.li.fi/tx/${hash}`
}

export function StatusTracker({ status, txHash, fromChainId, toChainId }: Props) {
  if (!txHash) return null

  const isDone = status?.status === 'DONE'
  const isFailed = status?.status === 'FAILED'
  const isPending = !isDone && !isFailed

  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900/80 p-4 space-y-3 text-sm">
      <div className="flex items-center gap-2">
        <span
          className={clsx(
            'w-2 h-2 rounded-full',
            isDone ? 'bg-green-400' : isFailed ? 'bg-red-400' : 'bg-yellow-400 animate-pulse'
          )}
        />
        <span className={clsx(isDone ? 'text-green-400' : isFailed ? 'text-red-400' : 'text-yellow-300')}>
          {statusLabel(status)}
        </span>
      </div>

      {txHash && (
        <a
          href={explorerUrl(txHash, fromChainId)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-400 hover:underline block truncate"
        >
          Source tx: {txHash.slice(0, 16)}...{txHash.slice(-8)}
        </a>
      )}

      {status?.toTxHash && (
        <a
          href={explorerUrl(status.toTxHash, toChainId)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-indigo-400 hover:underline block truncate"
        >
          Destination tx: {status.toTxHash.slice(0, 16)}...{status.toTxHash.slice(-8)}
        </a>
      )}

      {isPending && (
        <p className="text-xs text-zinc-500">Polling every 5 seconds. You can close this — the transaction is already submitted.</p>
      )}
    </div>
  )
}
