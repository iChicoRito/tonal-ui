"use client"
import { useState, type ReactNode } from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge as Pill } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTitle, SheetHeader } from "@/components/ui/sheet"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

export function Detail({
  title,
  onClose,
  children,
}: {
  title: ReactNode
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="break-words">{title}</SheetTitle>
        </SheetHeader>
        <div className="space-y-5 px-5 pb-8 wrap-anywhere">{children}</div>
      </SheetContent>
    </Sheet>
  )
}
export function Badge({ value }: { value: string }) {
  const color = /^premium$/i.test(value)
    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
    : /^(ultra|running|open|priority)$/i.test(value)
      ? "bg-sky-500/15 text-sky-800 dark:text-sky-300"
      : /^(paid|active|done|solved|ready|visible|reviewed)$/i.test(value)
        ? "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"
        : /failed|suspended|banned|revoked|chargeback/i.test(value)
          ? "bg-red-500/12 text-red-700 dark:text-red-300"
          : "bg-muted text-muted-foreground"
  return (
    <Pill variant="secondary" className={"capitalize " + color}>
      {value.replaceAll("_", " ")}
    </Pill>
  )
}
export function Stats({ items }: { items: { label: string; value: ReactNode; hint?: ReactNode }[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-3">
      {items.map((i) => (
        <div key={i.label} className="rounded-xl bg-card border p-4 shadow-xs">
          <div className="text-muted-foreground text-sm font-medium">{i.label}</div>
          <div className="mt-2 text-2xl tracking-tight font-semibold tabular-nums">{i.value}</div>
          {i.hint && <div className="text-xs mt-1 text-muted-foreground">{i.hint}</div>}
        </div>
      ))}
    </div>
  )
}
function csvCell(value: unknown) {
  const raw = String(value ?? "")
  return '"' + (/^[\s]*[=+@-]/.test(raw) ? "'" : "") + raw.replaceAll('"', '""') + '"'
}
type Props<T extends { id: string }> = {
  rows: T[]
  columns: Record<string, string>
  render?: Record<string, (row: T) => ReactNode>
  onOpen?: (row: T) => void
  filters?: string[]
  date?: string
  bulk?: (rows: T[]) => ReactNode
}
export function Grid<T extends { id: string }>({
  rows,
  columns,
  render,
  onOpen,
  filters = [],
  date,
  bulk,
}: Props<T>) {
  const keys = Object.keys(columns)
  const [q, query] = useState(""),
    [filtersBy, filter] = useState<Record<string, string>>({}),
    [from, start] = useState(""),
    [to, end] = useState("")
  const [sort, order] = useState(""),
    [asc, direction] = useState(true),
    [hidden, hide] = useState<string[]>([]),
    [choosing, choose] = useState(false)
  const [page, move] = useState(0),
    [size, resize] = useState(15),
    [checked, check] = useState<string[]>([])
  const visible = keys.filter((k) => !hidden.includes(k))
  const text = (r: T, k: string) => String(r[k as keyof T] ?? "")
  const results = rows.filter(
    (r) =>
      (!q || keys.some((k) => text(r, k).toLowerCase().includes(q.trim().toLowerCase()))) &&
      filters.every((k) => !filtersBy[k] || filtersBy[k] === text(r, k)) &&
      (!date || ((!from || text(r, date).slice(0, 10) >= from) && (!to || text(r, date).slice(0, 10) <= to))),
  )
  if (sort)
    results.sort(
      (a, b) => (asc ? 1 : -1) * text(a, sort).localeCompare(text(b, sort), "en", { numeric: true }),
    )
  const count = Math.ceil(results.length / size),
    index = Math.max(0, Math.min(page, count - 1))
  const shown = results.slice(index * size, (index + 1) * size),
    selected = results.filter((r) => checked.includes(r.id)),
    all = shown.length > 0 && shown.every((r) => checked.includes(r.id))
  function exportCsv() {
    const data = [
      visible.map((k) => columns[k]),
      ...(selected.length ? selected : results).map((r) => visible.map((k) => text(r, k))),
    ]
    const a = document.createElement("a")
    a.href = URL.createObjectURL(
      new Blob([data.map((row) => row.map(csvCell).join(",")).join("\r\n")], {
        type: "text/csv;charset=utf-8",
      }),
    )
    a.download = location.pathname.slice(1) + ".csv"
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <div className="space-y-3 min-w-0">
      <div
        className="flex flex-wrap items-center gap-2"
        onChange={() => {
          move(0)
          check([])
        }}
      >
        <div className="relative min-w-36 grow max-w-sm">
          <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            placeholder="Search…"
            aria-label="Search rows"
            className="pl-9 h-9"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        </div>
        {filters.map((k) => (
          <select
            key={k}
            className="control h-9"
            aria-label={columns[k] || k}
            value={filtersBy[k] || ""}
            onChange={(e) => filter({ ...filtersBy, [k]: e.target.value })}
          >
            <option value="">{columns[k] || k}</option>
            {[...new Set(rows.map((r) => text(r, k)))]
              .filter(Boolean)
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        ))}
        {date && (
          <div className="flex flex-wrap gap-1 items-center">
            <input
              type="date"
              aria-label="From"
              className="control h-9"
              value={from}
              onChange={(e) => start(e.target.value)}
            />
            –
            <input
              type="date"
              className="control h-9"
              aria-label="To"
              value={to}
              onChange={(e) => end(e.target.value)}
            />
          </div>
        )}
        <Button variant="outline" aria-label="Columns" onClick={() => choose(true)}>
          <Columns3 />
          <span className="hidden xl:inline">Columns</span>
        </Button>
        <Button variant="outline" disabled={!results.length} onClick={exportCsv} aria-label="Export CSV">
          <Download />
          CSV
        </Button>
      </div>
      <Dialog open={choosing} onOpenChange={choose}>
        <DialogContent>
          <DialogTitle>Visible columns</DialogTitle>
          {keys.map((k) => (
            <label key={k} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={visible.includes(k)}
                disabled={visible.length === 1 && visible.includes(k)}
                onChange={(e) => hide(e.target.checked ? hidden.filter((x) => x !== k) : [...hidden, k])}
              />
              {columns[k]}
            </label>
          ))}
        </DialogContent>
      </Dialog>
      {selected.length > 0 && (
        <div className="flex items-center flex-wrap gap-3">
          <span>{selected.length} selected</span>
          {bulk?.(selected)}
          <Button size="sm" variant="ghost" onClick={() => check([])}>
            Clear selection
          </Button>
        </div>
      )}
      <div className="rounded-xl border overflow-hidden bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-10 pl-4">
                <input
                  type="checkbox"
                  aria-label="Select page"
                  checked={all}
                  onChange={() =>
                    check(
                      all
                        ? checked.filter((id) => !shown.some((r) => r.id === id))
                        : [...new Set([...checked, ...shown.map((r) => r.id)])],
                    )
                  }
                />
              </TableHead>
              {visible.map((k) => {
                const Icon = sort !== k ? ArrowUpDown : asc ? ArrowUp : ArrowDown
                return (
                  <TableHead key={k}>
                    <button
                      className="inline-flex gap-1.5 items-center text-xs text-muted-foreground"
                      onClick={() => {
                        order(k)
                        direction(k !== sort || !asc)
                        move(0)
                      }}
                    >
                      {columns[k]}
                      <Icon size={12} />
                    </button>
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((r) => (
              <TableRow
                key={r.id}
                data-state={checked.includes(r.id) ? "selected" : undefined}
                className={onOpen ? "cursor-pointer" : ""}
                tabIndex={onOpen ? 0 : undefined}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && e.key === "Enter") onOpen?.(r)
                }}
                onClick={(e) => {
                  if (!(e.target as Element).closest("input,a,button,select,label,[role=button]")) onOpen?.(r)
                }}
              >
                <TableCell className="pl-4">
                  <input
                    type="checkbox"
                    aria-label={"Select " + r.id}
                    checked={checked.includes(r.id)}
                    onChange={(e) =>
                      check(e.target.checked ? [...checked, r.id] : checked.filter((x) => x !== r.id))
                    }
                  />
                </TableCell>
                {visible.map((k) => (
                  <TableCell key={k} className="max-w-80 truncate pr-5">
                    {render?.[k] ? render[k](r) : text(r, k) || "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!shown.length && (
          <div className="p-10 text-center text-muted-foreground">
            No results found.{" "}
            <Button
              variant="link"
              onClick={() => {
                query("")
                filter({})
                start("")
                end("")
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t p-3 text-xs text-muted-foreground">
          <span className="mr-auto">
            {results.length ? index * size + 1 : 0}–{index * size + shown.length} of{" "}
            {results.length.toLocaleString()}
          </span>
          <select
            className="control"
            aria-label="Rows per page"
            value={size}
            onChange={(e) => {
              resize(+e.target.value)
              move(0)
            }}
          >
            {[15, 30, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Previous page"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Next page"
            disabled={index + 1 >= count}
            onClick={() => move(index + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
