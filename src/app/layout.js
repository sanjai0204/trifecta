import './globals.css'

export const metadata = {
  title: 'Trifecta — Money, Health, Time',
  description: 'Keep money, health, and time in step.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  )
}
