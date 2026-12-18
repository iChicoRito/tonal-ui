"use client"
import { useRef, useState, type ReactNode } from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Search,
  SearchX,
  type LucideIcon,
} from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Badge as Pill } from "@/components/ui/badge"
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

const detailSizes = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-2xl",
} as const

export function Detail({
  title,
  description,
  badges,
  footer,
  size = "lg",
  onClose,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  badges?: ReactNode
  footer?: ReactNode
  size?: "sm" | "md" | "lg"
  onClose: () => void
  children: ReactNode
}) {
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        ref={popup}
        initialFocus={popup}
        className={cn("flex max-h-[min(88dvh,56rem)] flex-col gap-0 overflow-hidden rounded-xl p-0", detailSizes[size])}
      >
        <DialogHeader className="gap-1.5 border-b px-6 pt-5 pb-4 pr-14">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <DialogTitle className="text-lg font-semibold tracking-tight break-words">{title}</DialogTitle>
            {badges}
          </div>
          {description && (
            <DialogDescription className="break-words" render={<div />}>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <ScrollArea className="flex min-h-0 flex-auto flex-col">
          <div className="grid gap-6 px-6 py-5 wrap-anywhere">{children}</div>
        </ScrollArea>
        {footer && (
          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3.5 sm:items-center">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
export function Section({
  title,
  hint,
  note,
  action,
  surface,
  tone,
  children,
}: {
  title: ReactNode
  hint?: ReactNode
  note?: ReactNode
  action?: ReactNode
  surface?: boolean
  tone?: "danger"
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        "grid gap-3",
        tone === "danger" && "rounded-lg border border-destructive/25 bg-destructive/[0.04] p-4",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className={cn("text-sm font-semibold", tone === "danger" && "text-destructive")}>{title}</h3>
        {(hint || action) && (
          <div className="flex items-center gap-3">
            {hint && <p className="text-xs text-muted-foreground tabular-nums">{hint}</p>}
            {action}
          </div>
        )}
      </div>
      {note && <p className="-mt-1.5 text-xs text-muted-foreground">{note}</p>}
      {surface && tone !== "danger" ? (
        <div className="grid gap-4 rounded-lg border bg-muted/20 p-4">{children}</div>
      ) : (
        children
      )}
    </section>
  )
}
export function Facts({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <dl className="divide-y divide-border/60 overflow-hidden rounded-lg border bg-muted/20 text-sm">
      {items.map(([label, value], i) => (
        <div key={i} className="grid gap-0.5 px-3.5 py-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">
          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-sm text-foreground tabular-nums">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Field({
  label,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: ReactNode
  hint?: ReactNode
  htmlFor?: string
  className?: string
  children: ReactNode
}) {
  const header = (
    <div className="flex items-baseline justify-between gap-2 text-xs font-medium text-muted-foreground">
      <span>{label}</span>
      {hint && <span className="font-normal tabular-nums">{hint}</span>}
    </div>
  )
  if (htmlFor) {
    return (
      <div className={cn("grid gap-1.5", className)}>
        <label htmlFor={htmlFor}>{header}</label>
        {children}
      </div>
    )
  }
  return (
    <label className={cn("grid gap-1.5", className)}>
      {header}
      {children}
    </label>
  )
}
// One readable date format everywhere: "Dec 18, 2026" or "Dec 18, 2026, 9:04 PM".
export function when(value?: string) {
  if (!value) return "—"
  if (/^\d{4}-\d{2}-\d{2}$/.test(value))
    return new Date(value + "T00:00").toLocaleDateString("en-US", { dateStyle: "medium" })
  const d = new Date(value)
  return isNaN(+d) ? value : d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
}
// Recharts styles from theme tokens, so charts follow light and dark mode.
export const chartTick = { fill: "var(--muted-foreground)", fontSize: 11 }
export const chartTooltip = {
  contentStyle: {
    background: "var(--popover)",
    color: "var(--popover-foreground)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    boxShadow: "0 4px 16px rgb(0 0 0 / 0.12)",
    fontSize: 12,
    padding: "6px 10px",
  },
  labelStyle: { color: "var(--muted-foreground)", marginBottom: 2 },
  itemStyle: { color: "var(--popover-foreground)", padding: 0 },
}
export const plural = (n: number, word: string) => n + " " + word + (n === 1 ? "" : "s")
// Rows of "date · text" (or plain text) shown as a quiet timeline.
export function Timeline({ rows, empty }: { rows: string[]; empty: ReactNode }) {
  if (!rows.length) return <>{empty}</>
  return (
    <ol className="relative ml-1.5 grid gap-3 border-l border-border/80 pl-4 text-sm">
      {rows.map((text, i) => {
        const [head, ...rest] = text.split(" · ")
        const dated = rest.length > 0 && /^\d{4}-\d{2}-\d{2}/.test(head)
        return (
          <li key={i} className="relative grid gap-0.5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">
            <span
              aria-hidden="true"
              className="absolute -left-[20.5px] top-1.5 size-2 rounded-full bg-muted-foreground/45 ring-4 ring-popover"
            />
            {dated && <span className="text-xs text-muted-foreground tabular-nums">{when(head)}</span>}
            <span className={cn("whitespace-pre-wrap break-words text-foreground", !dated && "sm:col-span-2")}>
              {dated ? rest.join(" · ") : text}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
const iso = (d: Date) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
export function DatePicker({
  label,
  value,
  onChange,
  min,
  placeholder = "Pick a date",
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  min?: string
  placeholder?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const date = value ? new Date(value + "T00:00") : undefined
  const earliest = min ? new Date(min + "T00:00") : undefined
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            aria-label={label}
            className={cn("h-9 justify-start font-normal", !date && "text-muted-foreground", className)}
          />
        }
      >
        <CalendarDays />
        {date ? date.toLocaleDateString("en-US", { dateStyle: "medium" }) : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date ?? earliest}
          disabled={earliest ? { before: earliest } : undefined}
          onSelect={(d) => {
            onChange(d ? iso(d) : "")
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
type Option = string | { value: string; label: ReactNode }
export function Choice({
  label,
  options,
  value,
  defaultValue,
  onChange,
  name,
  className,
}: {
  label: string
  options: Option[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  name?: string
  className?: string
}) {
  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))
  return (
    <Select
      items={items}
      name={name}
      value={value}
      defaultValue={value === undefined ? (defaultValue ?? items[0]?.value) : undefined}
      onValueChange={(v) => {
        if (v != null) onChange?.(v)
      }}
    >
      <SelectTrigger aria-label={label} className={cn("h-9 min-w-28 max-w-full", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
}: {
  icon: LucideIcon
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <Empty className={cn("border", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {children && <EmptyDescription>{children}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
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
          <Choice
            key={k}
            label={columns[k] || k}
            value={filtersBy[k] || ""}
            onChange={(v) => {
              filter({ ...filtersBy, [k]: v })
              move(0)
              check([])
            }}
            options={[
              { value: "", label: columns[k] || k },
              ...[...new Set(rows.map((r) => text(r, k)))].filter(Boolean).sort(),
            ]}
          />
        ))}
        {date && (
          <div className="flex flex-wrap gap-1 items-center">
            <DatePicker label="From" placeholder="From" value={from} onChange={(v) => { start(v); move(0); check([]) }} />
            –
            <DatePicker label="To" placeholder="To" min={from} value={to} onChange={(v) => { end(v); move(0); check([]) }} />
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
        <DialogContent className="gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md">
          <DialogHeader className="gap-1 border-b px-6 pt-5 pb-4 pr-14">
            <DialogTitle className="text-base font-semibold">Visible columns</DialogTitle>
            <DialogDescription>
              {visible.length} of {keys.length} columns shown
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4">
            <div className="divide-y overflow-hidden rounded-lg border bg-muted/15">
              {keys.map((k) => (
                <label
                  key={k}
                  className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-muted/50"
                >
                  <Checkbox
                    checked={visible.includes(k)}
                    disabled={visible.length === 1 && visible.includes(k)}
                    onCheckedChange={(on) => hide(on ? hidden.filter((x) => x !== k) : [...hidden, k])}
                  />
                  <span>{columns[k]}</span>
                </label>
              ))}
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3">
            <Button onClick={() => choose(false)}>Done</Button>
          </DialogFooter>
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
                <Checkbox
                  aria-label="Select page"
                  checked={all}
                  onCheckedChange={() =>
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
                  if (!(e.target as Element).closest("input,a,button,select,label,[role=button],[role=checkbox]")) onOpen?.(r)
                }}
              >
                <TableCell className="pl-4">
                  <Checkbox
                    aria-label={"Select " + r.id}
                    checked={checked.includes(r.id)}
                    onCheckedChange={(on) =>
                      check(on ? [...checked, r.id] : checked.filter((x) => x !== r.id))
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
          <EmptyState
            icon={SearchX}
            title="No results found"
            className="rounded-none border-0"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  query("")
                  filter({})
                  start("")
                  end("")
                }}
              >
                Clear filters
              </Button>
            }
          >
            Try another search or remove a filter.
          </EmptyState>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t p-3 text-xs text-muted-foreground">
          <span className="mr-auto">
            {results.length ? index * size + 1 : 0}–{index * size + shown.length} of{" "}
            {results.length.toLocaleString()}
          </span>
          <Choice
            label="Rows per page"
            className="h-8 min-w-20"
            value={String(size)}
            onChange={(v) => {
              resize(+v)
              move(0)
            }}
            options={["15", "30", "50", "100"]}
          />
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
