import type { ParsedIntent, QuoteSummary } from '@/types'

const BASE = 'https://li.quest/v1'

function headers(): HeadersInit {
  const key = process.env.NEXT_PUBLIC_LIFI_API_KEY
  return key ? { 'x-lifi-api-key': key } : {}
}

export const CHAIN_IDS: Record<string, number | string> = {
  ethereum: 1,
  arbitrum: 42161,
  base: 8453,
  polygon: 137,
  solana: 1151111081099710,
}

interface LifiToken {
  symbol: string
  address: string
  decimals: number
}

const tokenCache = new Map<string, LifiToken[]>()

async function getTokensForChain(chainId: number | string): Promise<LifiToken[]> {
  const key = String(chainId)
  if (tokenCache.has(key)) return tokenCache.get(key)!

  const res = await fetch(`${BASE}/tokens?chains=${chainId}`, { headers: headers() })
  if (!res.ok) throw new Error(`Failed to fetch tokens for chain ${chainId}`)
  const data = await res.json()
  const tokens: LifiToken[] = data.tokens?.[key] ?? []
  tokenCache.set(key, tokens)
  return tokens
}

function findToken(tokens: LifiToken[], symbol: string): LifiToken {
  const upper = symbol.toUpperCase()
  const found = tokens.find((t) => t.symbol.toUpperCase() === upper)
  if (!found) throw new Error(`Token "${symbol}" not found. Check spelling or try a different symbol.`)
  return found
}

function toBaseUnits(amount: string, decimals: number): string {
  const [whole = '0', frac = ''] = amount.split('.')
  const fracPadded = frac.padEnd(decimals, '0').slice(0, decimals)
  const result = BigInt(whole) * BigInt(10 ** decimals) + BigInt(fracPadded || '0')
  return result.toString()
}

function formatUnits(raw: string, decimals: number): string {
  const n = BigInt(raw)
  const d = BigInt(10 ** decimals)
  const whole = n / d
  const frac = (n % d).toString().padStart(decimals, '0').replace(/0+$/, '')
  return frac ? `${whole}.${frac}` : `${whole}`
}

export async function fetchLifiQuote(
  intent: ParsedIntent,
  fromAddress?: string,
  toAddress?: string
): Promise<QuoteSummary> {
  const fromChainId = CHAIN_IDS[intent.fromChain]
  const toChainId = CHAIN_IDS[intent.toChain]

  if (!fromChainId) throw new Error(`Unsupported source chain: "${intent.fromChain}"`)
  if (!toChainId) throw new Error(`Unsupported destination chain: "${intent.toChain}"`)

  const [fromTokens, toTokens] = await Promise.all([
    getTokensForChain(fromChainId),
    getTokensForChain(toChainId),
  ])

  const fromTokenMeta = findToken(fromTokens, intent.fromToken)
  const toTokenMeta = findToken(toTokens, intent.toToken)
  const fromAmountBaseUnits = toBaseUnits(intent.amount, fromTokenMeta.decimals)

  const params = new URLSearchParams({
    fromChain: String(fromChainId),
    toChain: String(toChainId),
    fromToken: fromTokenMeta.address,
    toToken: toTokenMeta.address,
    fromAmount: fromAmountBaseUnits,
    slippage: '0.005',
  })
  if (fromAddress) params.set('fromAddress', fromAddress)
  if (toAddress) params.set('toAddress', toAddress)

  const res = await fetch(`${BASE}/quote?${params}`, { headers: headers() })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? `LI.FI quote failed (${res.status})`)
  }
  const q = await res.json()

  const feeCosts = (q.estimate?.feeCosts ?? []) as Array<{ amountUSD: string }>
  const gasCosts = (q.estimate?.gasCosts ?? []) as Array<{ amountUSD: string }>
  const totalFees = feeCosts.reduce((s, f) => s + parseFloat(f.amountUSD ?? '0'), 0)
  const totalGas = gasCosts.reduce((s, g) => s + parseFloat(g.amountUSD ?? '0'), 0)

  const SOLANA_CHAIN_ID = String(CHAIN_IDS.solana)
  const isSolana =
    String(fromChainId) === SOLANA_CHAIN_ID || String(toChainId) === SOLANA_CHAIN_ID

  return {
    fromChainId,
    toChainId,
    fromToken: intent.fromToken.toUpperCase(),
    toToken: intent.toToken.toUpperCase(),
    fromAmount: intent.amount,
    toAmount: formatUnits(q.estimate.toAmount, toTokenMeta.decimals),
    toAmountMin: formatUnits(q.estimate.toAmountMin, toTokenMeta.decimals),
    bridgeUsed: q.toolDetails?.name ?? q.tool ?? 'LI.FI',
    feeCostsUSD: totalFees.toFixed(2),
    gasCostsUSD: totalGas.toFixed(2),
    estimatedSeconds: q.estimate.executionDuration ?? 0,
    transactionRequest: q.transactionRequest,
    approvalAddress: q.estimate?.approvalAddress,
    fromTokenAddress: fromTokenMeta.address,
    fromAmountBaseUnits,
    isSolana,
  }
}
