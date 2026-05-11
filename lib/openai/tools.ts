export const tools = [
  {
    type: 'function' as const,
    name: 'get_cross_chain_quote',
    description:
      'Fetch the best cross-chain swap or bridge quote from LI.FI. ' +
      'Call this whenever the user wants to move or swap tokens across blockchains.',
    strict: true,
    parameters: {
      type: 'object',
      properties: {
        fromChain: {
          type: 'string',
          enum: ['ethereum', 'arbitrum', 'base', 'polygon', 'solana'],
          description:
            'Source blockchain. Normalise aliases: "arb"→"arbitrum", "eth"→"ethereum", "matic"→"polygon", "sol"→"solana".',
        },
        toChain: {
          type: 'string',
          enum: ['ethereum', 'arbitrum', 'base', 'polygon', 'solana'],
          description: 'Destination blockchain.',
        },
        fromToken: {
          type: 'string',
          description:
            'Source token symbol in uppercase, e.g. "USDC", "ETH", "SOL", "MATIC". Do not include chain prefix.',
        },
        toToken: {
          type: 'string',
          description: 'Destination token symbol in uppercase.',
        },
        amount: {
          type: 'string',
          description:
            'Human-readable amount as a string, e.g. "100" or "0.5". Do NOT convert to wei or lamports here.',
        },
      },
      required: ['fromChain', 'toChain', 'fromToken', 'toToken', 'amount'],
      additionalProperties: false,
    },
  },
]
