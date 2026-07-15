"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { CheckCircle2, XCircle, Loader2, ArrowRight, Home } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"

import { useTranslation } from "@/lib/i18n/useTranslation"

function PaymentCallbackContent() {
  const { t, langCode } = useTranslation()
  const searchParams = useSearchParams()
  const [status, setStatus] = React.useState<'loading' | 'success' | 'failed'>('loading')
  const [details, setDetails] = React.useState<{
    method: string;
    orderId: string;
    amount: string;
    code: string;
  }>({ method: '', orderId: '', amount: '', code: '' })

  React.useEffect(() => {
    const statusParam = searchParams.get('status')
    const method = searchParams.get('method') || ''
    const orderId = searchParams.get('orderId') || ''
    const amount = searchParams.get('amount') || '0'
    const code = searchParams.get('code') || ''

    setDetails({ method, orderId, amount, code })

    // Short delay for UX polish
    setTimeout(() => {
      setStatus(statusParam === 'success' ? 'success' : 'failed')
    }, 800)
  }, [searchParams])

  const formatPrice = (n: number) =>
    new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: "currency", currency: "VND" }).format(n)

  // Amount from VNPay is x100, from MoMo is exact
  const displayAmount = details.method === 'vnpay'
    ? parseInt(details.amount) / 100
    : parseInt(details.amount)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-md">

          {status === 'loading' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-6 text-center"
            >
              <Loader2 size={56} className="text-[#548cfc] animate-spin" />
              <p className="font-black uppercase tracking-widest text-foreground/50">
                {t('payment.processing')}
              </p>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-border rounded-3xl p-10 shadow-2xl flex flex-col items-center text-center gap-8"
            >
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
                className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center"
              >
                <CheckCircle2 size={52} className="text-green-500" />
              </motion.div>

              {/* Title */}
              <div className="space-y-2">
                <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">
                  {t('payment.success')}
                </h1>
                <p className="text-foreground/50 text-sm font-medium">
                  {t('payment.success_desc')}
                </p>
              </div>

              {/* Details */}
              <div className="w-full bg-secondary rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-foreground/40">{t('payment.order_id')}</span>
                  <span className="font-mono font-bold text-sm bg-background px-3 py-1 rounded-lg">#{details.orderId}</span>
                </div>
                {displayAmount > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase tracking-widest text-foreground/40">{t('payment.amount')}</span>
                    <span className="font-black text-green-500">{formatPrice(displayAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-foreground/40">{t('payment.method')}</span>
                  <span className="font-black text-sm uppercase">{details.method || 'Online'}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="w-full flex flex-col gap-3">
                <Link
                  href="/profile/orders"
                  className="w-full bg-[#548cfc] text-white py-4 rounded-[12px] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg shadow-[#548cfc]/20"
                >
                  {t('payment.view_order_btn')} <ArrowRight size={18} />
                </Link>
                <Link
                  href="/"
                  className="w-full bg-secondary border border-border text-foreground py-4 rounded-[12px] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-foreground hover:text-background transition-all"
                >
                  <Home size={18} /> {t('payment.home_btn')}
                </Link>
              </div>
            </motion.div>
          )}

          {status === 'failed' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-red-500/20 rounded-3xl p-10 shadow-2xl flex flex-col items-center text-center gap-8"
            >
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
                className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center"
              >
                <XCircle size={52} className="text-red-500" />
              </motion.div>

              {/* Title */}
              <div className="space-y-2">
                <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">
                  {t('payment.failed')}
                </h1>
                <p className="text-foreground/50 text-sm font-medium">
                  {t('payment.failed_desc').replace('{code}', details.code ? (langCode === 'EN' ? ` (Error code: ${details.code})` : ` (Mã lỗi: ${details.code})`) : '')}
                </p>
              </div>

              {/* Actions */}
              <div className="w-full flex flex-col gap-3">
                <Link
                  href="/checkout"
                  className="w-full bg-red-500 text-white py-4 rounded-[12px] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-black transition-all"
                >
                  {t('payment.retry_btn')}
                </Link>
                <Link
                  href="/"
                  className="w-full bg-secondary border border-border text-foreground py-4 rounded-[12px] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-foreground hover:text-background transition-all"
                >
                  <Home size={18} /> {t('payment.home_btn')}
                </Link>
              </div>
            </motion.div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function PaymentCallbackPage() {
  return (
    <React.Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={40} className="text-[#548cfc] animate-spin" />
      </div>
    }>
      <PaymentCallbackContent />
    </React.Suspense>
  )
}
