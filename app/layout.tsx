import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

// 使用 Inter 作为主字体 - 现代、易读
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

// JetBrains Mono 用于等宽字体显示（延迟数值等）
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: 'Global Website Monitor | Real-time Network Status Dashboard',
  description:
    'Monitor the accessibility and performance of major global websites from your current network. Pure frontend implementation with no backend required. Check AI services, video platforms, search engines and more.',
  keywords: [
    'website monitor',
    'network status',
    'uptime checker',
    'latency test',
    'ChatGPT status',
    'YouTube status',
    'frontend monitoring',
    'web performance',
  ],
  authors: [{ name: 'Website Monitor' }],
  creator: 'Website Monitor',
  publisher: 'Website Monitor',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Global Website Monitor',
    description:
      'Real-time monitoring and speed testing for global websites from your network',
    siteName: 'Global Website Monitor',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Global Website Monitor',
    description:
      'Real-time monitoring and speed testing for global websites from your network',
  },
  icons: {
    icon: [
      // {
      //   url: "/icon-light-32x32.png",
      //   media: "(prefers-color-scheme: light)",
      // },
      // {
      //   url: "/icon-dark-32x32.png",
      //   media: "(prefers-color-scheme: dark)",
      // },
      {
        url: '/icon.png',
        type: 'image/png',
      },
    ],
    apple: '/icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
    { media: "(prefers-color-scheme: light)", color: "#0a0a0f" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* 预连接常用资源域名以提升性能 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased min-h-screen">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
