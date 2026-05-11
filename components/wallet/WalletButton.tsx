'use client'

import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { metaMask } from 'wagmi/connectors'
import { useWalletModal } from '@solana/wallet-adapter-react-ui'
import { useWallet } from '@solana/wallet-adapter-react'

export function WalletButton() {
  const { address: evmAddress, isConnected: evmConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect: disconnectEvm } = useDisconnect()
  const { publicKey, disconnect: disconnectSolana, connected: solanaConnected } = useWallet()
  const { setVisible } = useWalletModal()

  function shortAddr(addr: string) {
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`
  }

  return (
    <div className="flex flex-wrap gap-2">
      {evmConnected ? (
        <button
          onClick={() => disconnectEvm()}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-mono transition-colors"
        >
          EVM: {shortAddr(evmAddress!)}
        </button>
      ) : (
        <button
          onClick={() => connect({ connector: metaMask() })}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 transition-colors"
        >
          Connect MetaMask
        </button>
      )}

      {solanaConnected ? (
        <button
          onClick={() => disconnectSolana()}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-mono transition-colors"
        >
          SOL: {shortAddr(publicKey!.toString())}
        </button>
      ) : (
        <button
          onClick={() => setVisible(true)}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 transition-colors"
        >
          Connect Phantom
        </button>
      )}
    </div>
  )
}
