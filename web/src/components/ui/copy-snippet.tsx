"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

const TOKEN_RE = /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|export|function|return|const|let|var|if|else|true|false)\b|<\/?[a-zA-Z][\w-]*|\b[a-zA-Z_$][\w$]*(?=\s*\()|\b[a-zA-Z_$][\w$]*(?==))/g

function highlight(code: string) {
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0
    if (idx > last) out.push(code.slice(last, idx))
    const tok = m[0]
    let cls = "text-foreground"
    if (tok.startsWith("//")) cls = "text-muted-foreground italic"
    else if (tok.startsWith('"') || tok.startsWith("'")) cls = "text-emerald-400"
    else if (tok.startsWith("<")) cls = "text-sky-400"
    else if (/^(import|from|export|function|return|const|let|var|if|else|true|false)$/.test(tok)) cls = "text-violet-400"
    else if (code[idx + tok.length] === "=") cls = "text-amber-300"
    else cls = "text-blue-400"
    out.push(<span key={idx} className={cls}>{tok}</span>)
    last = idx + tok.length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

/** Success follows an actual clipboard write; errors leave selectable source visible. */
export function CopySnippet({ code, label = "Code snippet" }: { code: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copying" | "copied" | "error">("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(true)
  const tokens = useMemo(() => highlight(code), [code])
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; clearTimeout(timer.current) } }, [])
  async function copy() { clearTimeout(timer.current); setState("copying"); try { await navigator.clipboard.writeText(code); if (!mounted.current) return; setState("copied"); timer.current = setTimeout(() => setState("idle"), 2400) } catch { if (mounted.current) setState("error") } }
  return <div data-slot="copy-snippet"><div><span>{label}</span><Button variant="secondary" size="sm" disabled={state === "copying"} onClick={copy}>{state === "copied" ? <Check /> : <Copy />}{state === "copied" ? "Copied" : state === "copying" ? "Copying…" : "Copy"}</Button></div><ScrollArea><pre tabIndex={0} aria-label={label} style={{ overflow: "visible", maxWidth: "none", width: "max-content", minWidth: "100%", paddingBottom: 10 }}><code>{tokens}</code></pre></ScrollArea><p role="status">{state === "error" ? "Clipboard unavailable. Select and copy the code above." : ""}</p></div>
}
