import { EVM, Solana, createConfig } from '@lifi/sdk'
import { getWalletClient, switchChain } from '@wagmi/core'
import type { SignerWalletAdapter } from '@solana/wallet-adapter-base'
import { wagmiConfig } from '@/lib/wagmi/config'

let initialized = false

export function initLifiSdk(getAdapter: () => unknown) {
  const config = {
    integrator: 'ChainPilot',
    providers: [
      EVM({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getWalletClient: () => getWalletClient(wagmiConfig) as any,
        switchChain: async (chainId: number) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const chain = await switchChain(wagmiConfig, { chainId: chainId as any })
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          return getWalletClient(wagmiConfig, { chainId: chain.id as any }) as any
        },
      }),
      Solana({
        async getWalletAdapter() {
          return getAdapter() as SignerWalletAdapter
        },
      }),
    ],
  }

  createConfig(config)
  initialized = true
}

export { initialized }
