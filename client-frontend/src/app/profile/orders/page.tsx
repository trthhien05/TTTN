"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  Package, Calendar, ChevronRight, 
  ShoppingBag, ArrowLeft, Loader2,
  CheckCircle2, Clock, Truck, CreditCard
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getUserOrders, getMe } from "@/lib/api"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"

export default function UserOrdersPage() {
  const { t, langCode } = useTranslation()
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(true)
  const [orders, setOrders] = React.useState<any[]>([])
  const [user, setUser] = React.useState<any>(null)
  const [page, setPage] = React.useState(0)
  const [totalPages, setTotalPages] = React.useState(0)
  const [totalElements, setTotalElements] = React.useState(0)

  const formatPrice = (n: number) =>
    new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: "currency", currency: "VND" }).format(n || 0)

  const loadData = async (currentPage: number) => {
    setIsLoading(true)
    try {
      let currentUser = user
      if (!currentUser) {
        currentUser = await getMe()
        if (!currentUser) {
          router.push("/")
          return
        }
        setUser(currentUser)
      }
      
      const response = await getUserOrders(currentUser.id, currentPage, 5)
      setOrders(response.content || [])
      setTotalPages(response.totalPages || 0)
      setTotalElements(response.totalElements || 0)
    } catch (error) {
      console.error("Failed to load orders", error)
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => {
    loadData(page)
  }, [page])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "text-green-500 bg-green-500/10 border-green-500/20"
      case "PROCESSING": return "text-blue-500 bg-blue-500/10 border-blue-500/20"
      case "CANCELLED": return "text-red-500 bg-red-500/10 border-red-500/20"
      default: return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED": return <CheckCircle2 size={14} />
      case "PROCESSING": return <Truck size={14} />
      case "CANCELLED": return <Clock size={14} className="rotate-45" />
      default: return <Clock size={14} />
    }
  }

  if (isLoading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 size={40} className="text-[#548cfc] animate-spin" />
        <p className="text-foreground/50 font-bold uppercase tracking-widest text-sm">{t('orders.loading')}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <Link href="/profile" className="flex items-center gap-2 text-foreground/40 hover:text-foreground transition-colors group mb-4">
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest">{t('orders.back_to_profile')}</span>
              </Link>
              <h1 className="text-4xl font-black uppercase tracking-tighter leading-none">{t('orders.title')}</h1>
              <p className="text-foreground/50 text-sm font-medium">{t('orders.desc')}</p>
            </div>
            <div className="bg-card border border-border px-6 py-4 rounded-2xl flex items-center gap-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#548cfc]/10 flex items-center justify-center text-[#548cfc]">
                <ShoppingBag size={24} />
              </div>
              <div>
                <span className="block text-2xl font-black leading-none">{totalElements}</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{t('orders.total_elements')}</span>
              </div>
            </div>
          </div>

          {/* Orders List */}
          {!isLoading && orders.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-dashed border-border rounded-3xl p-20 flex flex-col items-center text-center space-y-6"
            >
              <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center text-foreground/20">
                <Package size={40} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase">{t('orders.empty_title')}</h3>
                <p className="text-foreground/50 max-w-xs mx-auto">{t('orders.empty_desc')}</p>
              </div>
              <Link 
                href="/" 
                className="bg-[#548cfc] text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-black transition-all shadow-lg shadow-[#548cfc]/20"
              >
                {t('orders.continue_shopping')}
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {orders.map((order, idx) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-card border border-border rounded-3xl overflow-hidden hover:border-[#548cfc]/30 transition-all shadow-sm group"
                >
                  <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                    
                    {/* Order Meta */}
                    <div className="md:w-48 space-y-4 shrink-0">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{t('orders.order_id')}</span>
                        <span className="block font-mono font-bold text-sm bg-secondary px-2 py-1 rounded w-fit">#{order.id}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{t('orders.ordered_date')}</span>
                        <div className="flex items-center gap-2 text-sm font-bold">
                          <Calendar size={14} className="text-foreground/30" />
                          {new Date(order.orderedDate).toLocaleDateString(langCode === 'EN' ? 'en-US' : 'vi-VN')}
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest w-fit ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </div>
                    </div>

                    {/* Order Content */}
                    <div className="flex-1 space-y-6">
                      <div className="space-y-4">
                        {order.items?.map((item: any, idx: number) => (
                          <div key={item.id || idx} className="flex items-center gap-4 group/item">
                            <div className="w-16 h-16 rounded-xl bg-secondary border border-border overflow-hidden p-2 flex items-center justify-center shrink-0">
                              <img 
                                src={item.imageUrl || "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop"} 
                                alt={item.productName} 
                                className="w-full h-full object-contain group-hover/item:scale-110 transition-transform"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-bold truncate">{item.productName}</h4>
                              <p className="text-xs text-foreground/40 font-bold mt-0.5">{t('orders.quantity')}: {item.quantity} • {formatPrice(item.price)}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-black">{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-6">
                        <div className="flex items-center gap-8">
                          <div className="flex items-center gap-2">
                            <Truck size={16} className="text-foreground/30" />
                            <span className="text-xs font-bold text-foreground/60">{order.carrier}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CreditCard size={16} className="text-foreground/30" />
                            <span className="text-xs font-bold text-foreground/60">VNPAY/COD</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">{t('orders.total_paid')}</span>
                          <span className="text-2xl font-black text-[#548cfc]">{formatPrice(order.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex md:flex-col justify-end gap-3 shrink-0">
                      <Link 
                        href={`/profile/orders/${order.id}`}
                        className="px-6 py-3 rounded-xl bg-secondary border border-border text-xs font-black uppercase tracking-widest hover:bg-foreground hover:text-background transition-all"
                      >
                        {t('orders.details_btn')}
                      </Link>
                      <Link 
                        href={`/profile/orders/${order.id}`}
                        className="p-3 rounded-xl bg-[#548cfc]/10 text-[#548cfc] hover:bg-[#548cfc] hover:text-white transition-all flex items-center justify-center"
                      >
                        <ChevronRight size={20} />
                      </Link>
                    </div>

                  </div>
                </motion.div>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button 
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="p-2 rounded-lg bg-card border border-border hover:border-[#548cfc] disabled:opacity-30 disabled:hover:border-border transition-all"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`w-10 h-10 rounded-lg text-sm font-black transition-all ${
                        page === i 
                          ? "bg-[#548cfc] text-white shadow-lg shadow-[#548cfc]/20" 
                          : "bg-card border border-border hover:border-[#548cfc]"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button 
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                    className="p-2 rounded-lg bg-card border border-border hover:border-[#548cfc] disabled:opacity-30 disabled:hover:border-border transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  )
}
