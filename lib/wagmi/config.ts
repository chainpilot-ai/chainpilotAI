import { createConfig, http } from 'wagmi'
import { mainnet, arbitrum, base, polygon } from 'wagmi/chains'
import { metaMask } from 'wagmi/connectors'

export const wagmiConfig = createConfig({
  chains: [mainnet, arbitrum, base, polygon],
  connectors: [metaMask()],
  transports: {
    [mainnet.id]: http(),
    [arbitrum.id]: http(),
    [base.id]: http(),
    [polygon.id]: http(),
  },
})
