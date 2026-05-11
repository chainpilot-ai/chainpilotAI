import type { QuoteSummary } from '@/types'

interface Props {
  quote: QuoteSummary
  onConfirm: () => void
  onCancel: () => void
  isExecuting: boolean
}

const CHAIN_NAMES: Record<string, string> = {
  '1': 'Ethereum',
  '42161': 'Arbitrum',
  '8453': 'Base',
  '137': 'Polygon',
  '1151111081099710': 'Solana',
}

function chainName(id: number | string) {
  return CHAIN_NAMES[String(id)] ?? String(id)
}

export function QuoteCard({ quote, onConfirm, onCancel, isExecuting }: Props) {
  const minutes = Math.ceil(quote.estimatedSeconds / 60)

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-zinc-900/80 backdrop-blur p-4 space-y-3 text-sm">
      <div className="flex items-center justify-between">
        <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider">Best Route</span>
        <span className="text-xs text-indigo-400 font-medium">{quote.bridgeUsed}</span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-zinc-300">
          <span className="text-zinc-500">From</span>
          <span className="font-medium">{quote.fromAmount} {quote.fromToken} <span className="text-zinc-500">on {chainName(quote.fromChainId)}</span></span>
        </div>
        <div className="flex justify-between text-zinc-300">
          <span className="text-zinc-500">To</span>
          <span className="font-medium text-green-400">~{quote.toAmount} {quote.toToken} <span className="text-zinc-500">on {chainName(quote.toChainId)}</span></span>
        </div>
        <div className="flex justify-between text-zinc-400 text-xs">
          <span>Min received</span>
          <span>{quote.toAmountMin} {quote.toToken}</span>
        </div>
      </div>

      <div className="border-t border-zinc-800 pt-2 flex justify-between text-zinc-400 text-xs">
        <span>Fees ${quote.feeCostsUSD} + Gas ${quote.gasCostsUSD}</span>
        <span>~{minutes} min</span>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={onConfirm}
          disabled={isExecuting}
          className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-colors"
        >
          {isExecuting ? 'Signing...' : 'Confirm & Execute'}
        </button>
        <button
          onClick={onCancel}
          disabled={isExecuting}
          className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-300 font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
