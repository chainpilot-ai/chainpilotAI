'use client'

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useSignIn } from '@clerk/nextjs'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.8741 2.6836-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.4673-.8064 5.9564-2.1818l-2.9087-2.2582c-.8064.54-1.8368.8591-3.0477.8591-2.3441 0-4.3282-1.5832-5.036-3.7105H.9573v2.3318C2.4382 15.9832 5.4818 18 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71c-.18-.54-.2827-1.1168-.2827-1.71s.1023-1.17.2827-1.71V4.9582H.9573C.3477 6.1732 0 7.5477 0 9s.3477 2.8268.9573 4.0418L3.964 10.71z" fill="#FBBC05"/>
      <path d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5814-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9573 4.9582L3.964 7.29C4.6718 5.1627 6.6559 3.5795 9 3.5795z" fill="#EA4335"/>
    </svg>
  )
}

export default function SignInPage() {
  const clerk = useSignIn() as any

  async function handleGoogleSignIn() {
    const signIn = clerk?.signIn ?? clerk
    if (!signIn?.authenticateWithRedirect) return
    await signIn.authenticateWithRedirect({
      strategy: 'oauth_google',
      redirectUrl: `${window.location.origin}/sso-callback`,
      redirectUrlComplete: '/',
    })
  }

  return (
    <div className="flex h-screen items-center justify-center bg-[#000000]">
      <div className="bg-[#111111] border border-[#2a2a2a] rounded-2xl p-8 w-80 space-y-6">
        <div>
          <p className="text-[#afafaf] text-xs font-medium tracking-widest uppercase mb-2">ChainPilot</p>
          <h1 className="text-white text-2xl font-medium">Welcome back</h1>
          <p className="text-[#6b6b6b] text-sm mt-1">Sign in to access your AI DeFi copilot</p>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 rounded-xl py-2.5 px-4 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <p className="text-[#6b6b6b] text-xs text-center">
          Non-custodial · Your keys never leave your wallet
        </p>
      </div>
    </div>
  )
}
