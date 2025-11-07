import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from '@/components/providers/Providers'

import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://invoiceflow.app'),
  title: 'InvoiceFlow | Free Online Invoice & Quotation Maker for Businesses',
  description: 'Create professional invoices and quotations instantly. Manage billing, track payments, and send branded invoices globally with InvoiceFlow.',
  keywords: [
    'invoice generator', 'quotation maker', 'billing software', 
    'invoice app', 'online invoicing', 'freelancer invoices', 
    'business invoice tool', 'PDF invoices', 'invoice tracking system'
  ].join(', '),
  openGraph: {
    title: 'InvoiceFlow - Free Online Invoice & Quotation Maker',
    description: 'Generate invoices and quotes instantly. Perfect for small businesses and freelancers worldwide.',
    url: 'https://invoiceflow.app',
    images: ['/og-image.png'],
    siteName: 'InvoiceFlow',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InvoiceFlow - Online Invoicing & Quotation Maker',
    description: 'Send professional invoices in minutes. Simple, global, and free.',
    images: ['/og-image.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
            <main>{children}</main>
        </Providers>
            
          
      </body>
    </html>
  )
}