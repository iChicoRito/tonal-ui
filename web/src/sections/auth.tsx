"use client"

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { VoiceOrb } from "@/components/ui/voice-orb"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register"
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [errorField, setErrorField] = React.useState<"email" | "password" | null>(null)
  const [errorText, setErrorText] = React.useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = email.trim()

    if (!EMAIL_RE.test(trimmed)) {
      setErrorField("email")
      setErrorText("Enter a valid email address.")
      return
    }

    if (!password || (isRegister && password.length < 8)) {
      setErrorField("password")
      setErrorText(isRegister ? "Password must be at least 8 characters." : "Enter your password.")
      return
    }

    setErrorField(null)
    setErrorText(null)
    toast.add({
      title: isRegister ? "Registration opens at launch" : "Sign-in opens at launch",
      description: "Authentication is in pre-production preview. All 150 free sounds are ready to play now.",
    })
  }

  const handleGoogle = () => {
    toast.add({
      title: "Google sign-in opens at launch",
      description: "Authentication is currently in pre-production preview.",
    })
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14 sm:py-20">
      <div className="mb-6 flex flex-col items-center text-center">
        <VoiceOrb size={32} state="idle" className="mb-3" />
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {isRegister ? "Create your account" : "Log in to tonal/ui"}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {isRegister
            ? "Start with 150 free UI sounds. Just an email and password."
            : "Sign in with Google or your email and password."}
        </p>
      </div>

      <Card>
        <CardHeader className="sr-only">
          <CardTitle>{isRegister ? "Create account" : "Log in"}</CardTitle>
          <CardDescription>
            {isRegister ? "Register with email and password" : "Log in with Google or email and password"}
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-5">
          {!isRegister && (
            <>
              <Button type="button" variant="outline" size="lg" className="w-full" onClick={handleGoogle}>
                <GoogleMark />
                Continue with Google
              </Button>
              <div className="relative flex items-center">
                <span className="w-full border-t border-border/60" />
                <span className="shrink-0 px-3 text-xs text-muted-foreground">or continue with email</span>
                <span className="w-full border-t border-border/60" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errorField === "email") {
                    setErrorField(null)
                    setErrorText(null)
                  }
                }}
                aria-invalid={errorField === "email" || undefined}
                required
                className="h-9"
              />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errorField === "password") {
                    setErrorField(null)
                    setErrorText(null)
                  }
                }}
                aria-invalid={errorField === "password" || undefined}
                minLength={isRegister ? 8 : undefined}
                required
                className="h-9"
              />
              {isRegister && !errorText && (
                <p className="text-xs text-muted-foreground">At least 8 characters.</p>
              )}
            </div>

            {errorText && (
              <p role="alert" className="text-xs text-destructive">
                {errorText}
              </p>
            )}

            <Button type="submit" size="lg" className="mt-1 w-full">
              {isRegister ? "Create account" : "Log in"}
            </Button>
          </form>

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/legal/terms" className="text-foreground underline underline-offset-4 hover:text-primary">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/legal/privacy" className="text-foreground underline underline-offset-4 hover:text-primary">
              Privacy Policy
            </Link>
            .
          </p>
        </CardContent>

        <CardFooter className="justify-center text-xs text-muted-foreground">
          {isRegister ? (
            <span>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                Log in
              </Link>
            </span>
          ) : (
            <span>
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                Create account
              </Link>
            </span>
          )}
        </CardFooter>
      </Card>
    </section>
  )
}
