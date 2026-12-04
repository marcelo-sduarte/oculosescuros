import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Martian_Mono, Schibsted_Grotesk } from 'next/font/google'
import type { ReactNode } from 'react'

// Order matters: shared structure → Holofote tokens → Ribalta sections.
import '@/styles/base.css'
import '@/styles/shared.css'
import '@/styles/family.css'
import '@/styles/nav.css'
import '@/styles/stage.css'
import '@/styles/agenda.css'
import '@/styles/screen.css'
import '@/styles/music.css'
import '@/styles/band.css'
import '@/styles/hire.css'
import '@/styles/footer.css'
import '@/styles/booking.css'

// No fallback metrics exist for Big Shoulders, so next/font cannot size-adjust a fallback.
const display = Big_Shoulders({ subsets: ['latin', 'latin-ext'], axes: ['opsz'], variable: '--font-display', display: 'swap', adjustFontFallback: false })
const body = Schibsted_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap' })
const mono = Martian_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: 'Óculos Escuros · ao vivo',
  description: 'Óculos Escuros: agenda de concertos, vídeos ao vivo, música e pedidos de data.',
  icons: { icon: '/brand/logo-320.png' },
}

export const viewport: Viewport = { themeColor: '#070a1f' }

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
