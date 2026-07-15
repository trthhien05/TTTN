"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Minus, Lock, ChevronLeft, ChevronRight } from "lucide-react"
import { useCartStore } from "@/store/cartStore"
import Link from "next/link"
import { getImageUrl } from "@/lib/utils"
import { useTranslation } from "@/lib/i18n/useTranslation"

export function CartDrawer() {
  const { t } = useTranslation()
  const {
    items, itemCount, subtotal, isDrawerOpen,
    closeDrawer, updateItem, removeItem, addItem
  } = useCartStore()

  const [trendingProducts, setTrendingProducts] = React.useState<any[]>([])

  React.useEffect(() => {
    async function loadTrending() {
      try {
        const { getProducts } = await import("@/lib/api")
        const all = await getProducts()
        const cartProductIds = new Set(items.map(i => i.product.id))
        const filtered = all.filter(p => !cartProductIds.has(p.id))
        setTrendingProducts(filtered.slice(0, 5))
      } catch (err) {
        console.error("Failed to load trending products", err)
      }
    }
    if (isDrawerOpen) {
      loadTrending()
    }
  }, [isDrawerOpen, items])

  const handleAddTrending = async (productId: number) => {
    try {
      await addItem({ id: productId, quantity: 1 })
    } catch (err) {
      console.error("Failed to add trending item to cart", err)
    }
  }

  const scrollContainerRef = React.useRef<HTMLDivElement>(null)

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n).replace("₫", "").trim()

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-[100]"
          />

          {/* Drawer Panel */}
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
            className="fixed top-0 right-0 h-full w-full max-w-[420px] bg-white z-[101] flex flex-col shadow-2xl overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 bg-white">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-900">{t("cart.title")}</h2>
                <span className="flex items-center justify-center w-6 h-6 bg-black text-white text-[11px] font-bold rounded-full">
                  {itemCount}
                </span>
              </div>
              <button
                onClick={closeDrawer}
                className="text-gray-400 hover:text-black transition-colors"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {/* Cart Items List */}
              <div className="px-6 space-y-8 mb-10">
                {items.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-32 px-6">
                    <div className="relative mb-6">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                        <svg 
                          width="32" 
                          height="32" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="1.5" 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          className="text-gray-400"
                        >
                          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
                        </svg>
                      </div>
                      <span className="absolute -top-1 -right-1 flex items-center justify-center w-6 h-6 bg-black text-white text-[11px] font-bold rounded-full border-4 border-white">
                        0
                      </span>
                    </div>
                    <h3 className="text-[20px] font-bold text-gray-900 mb-8">{t("cart.empty")}</h3>
                    <Link
                      href="/collections/all"
                      onClick={closeDrawer} 
                      className="w-full max-w-[200px] h-14 bg-[#1a1a1a] text-white rounded-[12px] text-sm font-bold transition-all hover:bg-black active:scale-95 flex items-center justify-center"
                    >
                      {t("cart.continue")}
                    </Link>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.product.id} className="flex gap-4 group">
                      {/* Image */}
                      <div className="w-[100px] h-[100px] bg-gray-50 rounded-xl overflow-hidden border border-gray-100 p-2 shrink-0">
                        <img
                          src={getImageUrl(item.product.imageUrl)}
                          alt={item.product.productName}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop";
                          }}
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div>
                          <div className="flex justify-between gap-2">
                            <h3 className="text-[13px] font-bold text-gray-900 leading-snug line-clamp-2">
                              {item.product.productName}
                            </h3>
                            <div className="flex flex-col items-end">
                              <div className="w-10 h-10 border border-gray-200 rounded flex items-center justify-center text-[13px] font-medium text-gray-500">
                                {item.quantity}
                              </div>
                              <button 
                                onClick={() => removeItem(item.product.id)}
                                className="mt-2 text-[11px] text-gray-400 hover:text-black underline underline-offset-2 transition-colors"
                              >
                                {t("cart.remove")}
                              </button>
                            </div>
                          </div>
                          <p className="text-[13px] font-bold text-gray-900 mt-1">
                            {formatPrice(item.product.price * item.quantity)}đ
                          </p>
                          <p className="text-[11px] text-gray-400 mt-1">Gradient Black / Linear White Jade Switch</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="bg-gray-50/50 py-8">
                  <div className="px-6 flex items-center justify-between mb-4">
                    <h3 className="text-[13px] font-bold text-gray-900">{t("cart.trending")}</h3>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleScroll('left')}
                        className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-black transition-colors cursor-pointer"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button 
                        onClick={() => handleScroll('right')}
                        className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-black transition-colors cursor-pointer"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                  
                  <div 
                    ref={scrollContainerRef}
                    className="flex overflow-x-auto no-scrollbar gap-4 px-6"
                  >
                    {trendingProducts.length === 0 ? (
                      <div className="text-xs text-gray-400 py-4 px-2">Không có gợi ý sản phẩm mới.</div>
                    ) : (
                      trendingProducts.map((product) => (
                        <div key={product.id} className="min-w-[280px] bg-white rounded-xl p-3 border border-gray-100 flex gap-3 shadow-sm hover:border-gray-200 transition-colors">
                          <div className="w-16 h-16 bg-gray-50 rounded-lg p-1 shrink-0 flex items-center justify-center">
                            <img 
                              src={getImageUrl(product.imageUrl)} 
                              className="w-full h-full object-contain" 
                              alt={product.productName}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop";
                              }}
                            />
                          </div>
                          <div className="flex-1 flex flex-col justify-center min-w-0">
                            <p className="text-[11px] font-bold text-gray-900 leading-tight mb-1 truncate" title={product.productName}>
                              {product.productName}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-red-500">{formatPrice(product.price)}đ</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleAddTrending(product.id)}
                            className="h-8 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-[10px] font-bold text-gray-900 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Plus size={10} /> {t("cart.add")}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-lg font-bold text-gray-900">{t("cart.total")}</span>
                  <span className="text-xl font-bold text-gray-900">{formatPrice(subtotal)} VND</span>
                </div>
                <p className="text-[11px] text-gray-400 mb-6">
                  {t("cart.tax_note")}
                  <button className="ml-1 text-gray-500 underline underline-offset-2">{t("cart.add_note")}</button>
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="flex items-center justify-center bg-[#f7d147] text-gray-900 h-14 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#eec632] transition-colors"
                  >
                    {t("cart.view_cart")}
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="flex items-center justify-center bg-black text-white h-14 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-2"
                  >
                    <Lock size={14} />
                    {t("cart.checkout")}
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
