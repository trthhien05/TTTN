"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  Package, Calendar, ChevronLeft, 
  ShoppingBag, ArrowLeft, Loader2,
  CheckCircle2, Clock, Truck, CreditCard,
  MapPin, Phone, User, Tag, Receipt
} from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { getOrderById, getMe } from "@/lib/api"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"

export default function OrderDetailPage() {
  const { t, langCode } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  
  const [isLoading, setIsLoading] = React.useState(true)
  const [order, setOrder] = React.useState<any>(null)

  const formatPrice = (n: number) =>
    new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: "currency", currency: "VND" }).format(n || 0)

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const me = await getMe()
        if (!me) {
          router.push("/")
          return
        }
        
        const data = await getOrderById(orderId)
        if (!data) {
          router.push("/profile/orders")
          return
        }
        setOrder(data)
      } catch (error) {
        console.error("Failed to load order details", error)
        router.push("/profile/orders")
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [orderId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "text-green-500 bg-green-500/10 border-green-500/20"
      case "PROCESSING": return "text-blue-500 bg-blue-500/10 border-blue-500/20"
      case "CANCELLED": return "text-red-500 bg-red-500/10 border-red-500/20"
      default: return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20"
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 size={40} className="text-[#548cfc] animate-spin" />
        <p className="text-foreground/50 font-bold uppercase tracking-widest text-sm">{t('order_detail.loading')}</p>
      </div>
    )
  }

  const itemsTotal = order.items?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0
  const discountTotal = order.appliedVouchers?.reduce((acc: number, v: any) => acc + v.discountAmount, 0) || 0

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="flex flex-col gap-4">
            <Link href="/profile/orders" className="flex items-center gap-2 text-foreground/40 hover:text-foreground transition-colors group w-fit">
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-black uppercase tracking-widest">{t('orders.title')}</span>
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-1">
                <h1 className="text-4xl font-black uppercase tracking-tighter leading-none flex items-center gap-4">
                  {t('order_detail.title')} <span className="text-[#548cfc]">#{order.id}</span>
                </h1>
                <p className="text-foreground/50 text-sm font-medium flex items-center gap-2">
                  <Calendar size={14} />
                  {t('order_detail.ordered_at').replace('{time}', new Date(order.orderedDate).toLocaleString(langCode === 'EN' ? 'en-US' : 'vi-VN'))}
                </p>
              </div>
              <div className={`px-6 py-2 rounded-full border text-xs font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                {order.status}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Items & Info */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Items Card */}
              <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-border bg-secondary/30">
                  <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2">
                    <Package size={16} />
                    {t('order_detail.items').replace('{count}', String(order.items?.length || 0))}
                  </h3>
                </div>
                <div className="p-6 space-y-6">
                  {order.items?.map((item: any, idx: number) => (
                    <div key={item.id || idx} className="flex gap-6 group">
                      <div className="w-20 h-20 rounded-2xl bg-secondary border border-border overflow-hidden p-2 flex items-center justify-center shrink-0">
                        <img 
                          src={item.imageUrl || "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop"} 
                          alt={item.productName} 
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="flex-1 space-y-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{item.productName}</h4>
                        <p className="text-xs text-foreground/40 font-bold uppercase tracking-widest">
                          SKU: {item.sku || "N/A"}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-xs font-bold text-foreground/60">{item.quantity} x {formatPrice(item.price)}</span>
                          <span className="text-sm font-black text-[#548cfc]">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-card border border-border rounded-3xl p-6 space-y-6 shadow-sm">
                  <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2 text-foreground/40">
                    <MapPin size={16} />
                    {t('order_detail.shipping_address')}
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <User size={16} className="text-[#548cfc] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-black leading-none">{order.shippingName}</p>
                        <p className="text-xs font-medium text-foreground/50">{order.shippingPhone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin size={16} className="text-[#548cfc] shrink-0 mt-0.5" />
                      <p className="text-xs font-medium leading-relaxed text-foreground/60">{order.shippingAddress}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-3xl p-6 space-y-6 shadow-sm">
                  <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2 text-foreground/40">
                    <Truck size={16} />
                    {t('order_detail.shipping_method')}
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-[#548cfc]">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black leading-none">{order.carrier || "Standard Delivery"}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 mt-1">{t('order_detail.shipping_fee').replace('{fee}', formatPrice(order.shippingFee))}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Payment Summary */}
            <div className="space-y-8">
              
              <div className="bg-card border border-border rounded-3xl p-8 space-y-8 shadow-sm">
                <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2">
                  <Receipt size={16} />
                  {t('order_detail.payment_details')}
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground/50 uppercase tracking-widest">
                    <span>{t('order_detail.subtotal')}</span>
                    <span className="text-foreground">{formatPrice(itemsTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-foreground/50 uppercase tracking-widest">
                    <span>{t('checkout.shipping_fee')}</span>
                    <span className="text-foreground">{formatPrice(order.shippingFee)}</span>
                  </div>
                  {discountTotal > 0 && (
                    <div className="flex items-center justify-between text-xs font-bold text-green-500 uppercase tracking-widest">
                      <span>{t('order_detail.discount')}</span>
                      <span>-{formatPrice(discountTotal)}</span>
                    </div>
                  )}
                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <span className="text-sm font-black uppercase tracking-widest">{t('order_detail.total')}</span>
                    <span className="text-2xl font-black text-[#548cfc]">{formatPrice(order.total)}</span>
                  </div>
                </div>

                <div className="bg-secondary/30 rounded-2xl p-4 space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30">{t('order_detail.payment_method')}</p>
                  <div className="flex items-center gap-3">
                    <CreditCard size={18} className="text-[#548cfc]" />
                    <span className="text-sm font-black">VNPAY/COD</span>
                  </div>
                </div>
              </div>

              {/* Vouchers if any */}
              {order.appliedVouchers?.length > 0 && (
                <div className="bg-card border border-border rounded-3xl p-6 space-y-4 shadow-sm">
                  <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2 text-foreground/40">
                    <Tag size={16} />
                    {t('order_detail.applied_vouchers')}
                  </h3>
                  {order.appliedVouchers.map((v: any, i: number) => (
                    <div key={i} className="flex items-center justify-between bg-green-500/5 border border-green-500/10 p-3 rounded-xl">
                      <span className="text-xs font-black text-green-600">{v.voucherCode}</span>
                      <span className="text-xs font-black text-green-600">-{formatPrice(v.discountAmount)}</span>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
