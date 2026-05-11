'use client'

import { useEffect, useRef, useState } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { metaMask } from 'wagmi/connectors'
import { useWalletModal } from '@solana/wallet-adapter-react-ui'
import { useWallet } from '@solana/wallet-adapter-react'

function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`
}

export function WalletButton() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const { address: evmAddress, isConnected: evmConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect: disconnectEvm } = useDisconnect()
  const { publicKey, disconnect: disconnectSolana, connected: solanaConnected } = useWallet()
  const { setVisible } = useWalletModal()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (evmConnected) {
    return (
      <button
        onClick={() => disconnectEvm()}
        className="px-3 py-1.5 rounded-lg bg-[#111111] border border-[#2a2a2a] hover:border-[#444] text-xs text-[#afafaf] hover:text-white font-mono transition-colors"
      >
        {shortAddr(evmAddress!)}
      </button>
    )
  }

  if (solanaConnected) {
    return (
      <button
        onClick={() => disconnectSolana()}
        className="px-3 py-1.5 rounded-lg bg-[#111111] border border-[#2a2a2a] hover:border-[#444] text-xs text-[#afafaf] hover:text-white font-mono transition-colors"
      >
        {shortAddr(publicKey!.toString())}
      </button>
    )
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="px-3 py-1.5 rounded-lg bg-[#111111] border border-[#2a2a2a] hover:border-[#444] text-xs text-[#afafaf] hover:text-white transition-colors"
      >
        Connect Wallet
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#111111] border border-[#2a2a2a] rounded-xl shadow-xl overflow-hidden z-50">
          <button
            onClick={() => {
              connect({ connector: metaMask() })
              setOpen(false)
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#afafaf] hover:text-white hover:bg-[#1a1a1a] transition-colors text-left"
          >
            <span className="text-base">🦊</span>
            MetaMask
          </button>
          <div className="h-px bg-[#2a2a2a]" />
          <button
            onClick={() => {
              setVisible(true)
              setOpen(false)
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#afafaf] hover:text-white hover:bg-[#1a1a1a] transition-colors text-left"
          >
            <span className="text-base">👻</span>
            Phantom
          </button>
        </div>
      )}
    </div>
  )
}
