import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '@/styles/portaria.css'

export const metadata: Metadata = {
  title: 'Portaria · Óculos Escuros',
  description: 'Controlo de entrada por QR Code. Acesso só para a equipa.',
  robots: { index: false, follow: false },
  icons: { icon: '/brand/logo-320.png', apple: '/brand/logo-320.png' },
}

export const viewport: Viewport = { themeColor: '#101225', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function PortariaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT">
      <body className="portaria">{children}</body>
    </html>
  )
}
