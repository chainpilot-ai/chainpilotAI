# ChainPilot — AI Cross-Chain DeFi Copilot

ChainPilot lets you swap and bridge tokens across blockchains using plain English. Just type what you want to do — ChainPilot finds the best route via LI.FI and executes it non-custodially through your connected wallet.

## Features

- Natural language cross-chain swaps and bridges
- Powered by LI.FI for best-route aggregation
- Supports Ethereum, Arbitrum, Base, Polygon, and Solana
- MetaMask (EVM) and Phantom (Solana) wallet support
- Persistent chat and transaction history (Supabase)
- Google OAuth login (Clerk)
- ChatGPT-style sidebar UI

## Stack

- Next.js 14 App Router + TypeScript
- OpenAI Responses API (gpt-4.1-mini)
- LI.FI SDK + REST API
- Supabase (Postgres + RLS)
- Clerk (Auth)
- wagmi v2 + viem v2 (EVM)
- @solana/wallet-adapter (Solana)

## Getting Started

1. Fill in your keys in `.env.local`
2. Run the Supabase SQL schema
3. `npm install && npm run dev`
