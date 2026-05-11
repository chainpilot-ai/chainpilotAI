'use client'

import { useEffect } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WagmiProvider } from './WagmiProvider'
import { SolanaProvider } from './SolanaProvider'
import { initLifiSdk } from '@/lib/lifi/sdk-config'

function LifiSdkInit({ children }: { children: React.ReactNode }) {
  const { wallet } = useWallet()

  useEffect(() => {
    initLifiSdk(() => wallet?.adapter)
  }, [wallet])

  return <>{children}</>
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider>
      <SolanaProvider>
        <LifiSdkInit>
          {children}
        </LifiSdkInit>
      </SolanaProvider>
    </WagmiProvider>
  )
}
