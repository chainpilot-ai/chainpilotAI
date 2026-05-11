import { executeRoute, getRoutes } from '@lifi/sdk'
import type { QuoteSummary } from '@/types'

export async function executeSolanaTransaction(quote: QuoteSummary): Promise<string> {
  // @lifi/sdk handles VersionedTransaction deserialization and Phantom signing
  // internally via the Solana provider configured in sdk-config.ts
  const routes = await getRoutes({
    fromChainId: Number(quote.fromChainId),
    toChainId: Number(quote.toChainId),
    fromTokenAddress: quote.fromTokenAddress,
    toTokenAddress: String(quote.transactionRequest
      ? (quote.transactionRequest as Record<string, unknown>).toTokenAddress ?? ''
      : ''),
    fromAmount: quote.fromAmountBaseUnits,
  })

  if (!routes.routes.length) {
    throw new Error('No Solana routes found. Try a different token pair.')
  }

  const route = routes.routes[0]
  const result = await executeRoute(route, {
    updateRouteHook: (updatedRoute) => {
      const status = updatedRoute.steps[0]?.execution?.status
      console.log('[ChainPilot] Solana route update:', status)
    },
  })

  const finalStep = result.steps[result.steps.length - 1]
  return finalStep.execution?.process?.[0]?.txHash ?? ''
}
