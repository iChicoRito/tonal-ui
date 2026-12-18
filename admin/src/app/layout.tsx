import "../index.css"
export const metadata = { title: "tonal/ui · Admin", robots: { index: false, follow: false } }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
