import type { Metadata } from "next"

import { AuthForm } from "@/sections/auth"

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free tonal/ui account with your email and password.",
}

export default function RegisterPage() {
  return <AuthForm mode="register" />
}
