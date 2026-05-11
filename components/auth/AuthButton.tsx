'use client'

import { SignInButton, UserButton } from '@clerk/nextjs'
import { useUser } from '@clerk/nextjs'

export function AuthButton() {
  const { isSignedIn, isLoaded } = useUser()

  if (!isLoaded) return null

  if (isSignedIn) {
    return <UserButton />
  }

  return (
    <SignInButton mode="redirect">
      <button className="text-sm px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-[#afafaf] hover:text-white hover:border-[#444] transition-colors">
        Sign in
      </button>
    </SignInButton>
  )
}
