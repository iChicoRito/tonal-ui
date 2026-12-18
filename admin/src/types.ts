export type Role = "Owner" | "Admin" | "Support"
export type Plan = "Free" | "Premium" | "Ultra"
export type User = {
  id: string
  name: string
  email: string
  status: string
  plan: Plan
  expiry: string
  signup: string
  lastLogin: string
  spent?: number
  notes: string[]
}
export type Order = {
  id: string
  userId: string
  plan: Plan
  type: string
  amount?: number
  refunded?: number
  status: string
  date: string
}
export type Sound = {
  id: string
  name: string
  category: string
  plan: Plan
  downloads: number
  collection: "Main" | "Keyboard"
}
export type Staff = { id: string; email: string; role: Role; twoStep: boolean; lastLogin: string }
export type Ticket = { id: string; userId: string; subject: string; status: string; updated: string }
export type Audit = {
  id: string
  time: string
  admin: string
  action: string
  target: string
  userId?: string
  reason: string
  before: string
  after: string
}
export type Download = { id: string; userId: string; soundId: string; date: string }
export type Change = { before?: unknown; after?: unknown; userId?: string; message?: string }
export type Input = Record<string, string>
export type Action = {
  roles: Role[]
  risky?: boolean
  word?: string
  run: (db: DB, id: string, input: Input, actor: Staff) => Change
}
export type DB = { audit: Audit[] } & import("./customer-service").Customers &
  import("./library-service").Library &
  import("./insight-service").Insights
export type ScreenProps = {
  page: string
  id: string
  db: DB
  actor: Staff
  go: (page: string, id?: string) => void
  run: (action: string, id: string, input?: Input) => Promise<boolean>
}
