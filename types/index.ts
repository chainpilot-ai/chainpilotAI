export interface ParsedIntent {
  action?: 'swap' | 'bridge'
  fromChain: string
  toChain: string
  fromToken: string
  toToken: string
  amount: string
}

export interface QuoteSummary {
  fromChainId: number | string
  toChainId: number | string
  fromToken: string
  toToken: string
  fromAmount: string
  toAmount: string
  toAmountMin: string
  bridgeUsed: string
  feeCostsUSD: string
  gasCostsUSD: string
  estimatedSeconds: number
  transactionRequest: unknown
  approvalAddress?: string
  fromTokenAddress: string
  fromAmountBaseUnits: string
  isSolana: boolean
}

export interface StatusResult {
  status: 'NOT_FOUND' | 'PENDING' | 'DONE' | 'FAILED'
  substatus?: string
  txHash?: string
  toTxHash?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  quote?: QuoteSummary
}

export interface Conversation {
  id: string
  title: string | null
  openai_response_id: string | null
  created_at: string
  updated_at: string
}

export interface StoredMessage {
  id: string
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  quote_data: QuoteSummary | null
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  conversation_id: string | null
  tx_hash: string
  from_chain: string
  to_chain: string
  from_token: string
  to_token: string
  from_amount: string
  to_amount: string
  bridge: string
  status: 'pending' | 'done' | 'failed'
  created_at: string
}
