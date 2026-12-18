import type { Metadata } from "next"

import { AuthForm } from "@/sections/auth"

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your tonal/ui account.",
}

export default function LoginPage() {
  return <AuthForm mode="login" />
}
