import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Vertibis - Partner Practice Dashboard",
  description: "CA Partner Dashboard for MSME Health Scoring",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
