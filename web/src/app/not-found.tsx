import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">404</p>
      <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The page you asked for does not exist.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button render={<Link href="/" />} nativeButton={false}>Back home</Button>
        <Button variant="outline" render={<Link href="/sounds" />} nativeButton={false}>Browse sounds</Button>
      </div>
    </section>
  )
}
