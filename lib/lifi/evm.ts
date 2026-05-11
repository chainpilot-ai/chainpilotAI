import { getWalletClient, readContract, waitForTransactionReceipt } from '@wagmi/core'
import { erc20Abi, type Address } from 'viem'
import { wagmiConfig } from '@/lib/wagmi/config'
import type { QuoteSummary } from '@/types'

const NATIVE_ADDRESS = '0x0000000000000000000000000000000000000000'

interface EvmTransactionRequest {
  to: Address
  data: `0x${string}`
  value?: string
  gasLimit?: string
}

export async function executeEvmTransaction(
  quote: QuoteSummary,
  userAddress: Address
): Promise<string> {
  const tx = quote.transactionRequest as EvmTransactionRequest
  const isNative =
    !quote.fromTokenAddress ||
    quote.fromTokenAddress.toLowerCase() === NATIVE_ADDRESS

  if (!isNative && quote.approvalAddress) {
    await ensureErc20Approval({
      tokenAddress: quote.fromTokenAddress as Address,
      spender: quote.approvalAddress as Address,
      amount: BigInt(quote.fromAmountBaseUnits),
      owner: userAddress,
    })
  }

  const walletClient = await getWalletClient(wagmiConfig)
  const hash = await walletClient.sendTransaction({
    to: tx.to,
    data: tx.data,
    value: tx.value ? BigInt(tx.value) : 0n,
    gas: tx.gasLimit ? BigInt(tx.gasLimit) : undefined,
  })

  return hash
}

async function ensureErc20Approval({
  tokenAddress,
  spender,
  amount,
  owner,
}: {
  tokenAddress: Address
  spender: Address
  amount: bigint
  owner: Address
}) {
  const allowance = (await readContract(wagmiConfig, {
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'allowance',
    args: [owner, spender],
  })) as bigint

  if (allowance >= amount) return

  const walletClient = await getWalletClient(wagmiConfig)

  // USDT edge case: must reset to 0 before setting a new non-zero allowance
  if (allowance > 0n) {
    const resetHash = await walletClient.writeContract({
      address: tokenAddress,
      abi: erc20Abi,
      functionName: 'approve',
      args: [spender, 0n],
    })
    await waitForTransactionReceipt(wagmiConfig, { hash: resetHash })
  }

  const approveHash = await walletClient.writeContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, amount],
  })
  await waitForTransactionReceipt(wagmiConfig, { hash: approveHash })
}
