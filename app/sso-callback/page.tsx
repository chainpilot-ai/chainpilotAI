import { AuthenticateWithRedirectCallback } from '@clerk/nextjs'

export default function SSOCallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-[#000000]">
      <AuthenticateWithRedirectCallback />
    </div>
  )
}
