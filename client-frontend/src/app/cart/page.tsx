
"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Trash2, Plus, Minus, ShoppingCart, Tag, ArrowRight, CheckCircle2, XCircle, Loader2, PackageX, ShoppingBag, AlertCircle, X } from "lucide-react"
import { useCartStore } from "@/store/cartStore"
import { applyVoucher, getNewReleases, type Product } from "@/lib/api"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import Link from "next/link"
import Image from "next/image"
import { useTranslation } from "@/lib/i18n/useTranslation"

// ── Inline Toast Component ────────────────────────────────────────────────────
function StockToast({ message, onClose }: { message: string; onClose: () => void }) {
  React.useEffect(() => {
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.95 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-[14px] shadow-xl shadow-red-100 max-w-sm w-[90vw]"
    >
      <AlertCircle size={18} className="shrink-0" />
      <span className="text-sm font-bold flex-1">{message}</span>
      <button onClick={onClose} className="text-red-400 hover:text-red-600 transition-colors">
        <X size={16} />
      </button>
    </motion.div>
  )
}

export default function CartPage() {
  const { t, langCode } = useTranslation()
  const {
    items, subtotal, selectedSubtotal, discount, voucherCode,
    updateItem, removeItem, clearAllItems, toggleSelection,
    setDiscount, isLoading, fetchCart, stockError, clearStockError
  } = useCartStore()

  const [voucherInput, setVoucherInput] = React.useState("")
  const [voucherMsg, setVoucherMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [isApplyingVoucher, setIsApplyingVoucher] = React.useState(false)
  const [clearConfirm, setClearConfirm] = React.useState(false)
  const [crossSellProducts, setCrossSellProducts] = React.useState<Product[]>([])
  const [qtyInputs, setQtyInputs] = React.useState<Record<number, string>>({})

  React.useEffect(() => {
    fetchCart()
    getNewReleases(6).then(setCrossSellProducts)
  }, [fetchCart])

  const shippingFee = selectedSubtotal > 500000 ? 0 : 30000
  const total = Math.max(0, selectedSubtotal + shippingFee - discount)
  const selectedCount = items.filter(i => i.isSelected !== false).length

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n)

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return
    setIsApplyingVoucher(true)
    setVoucherMsg(null)
    try {
      const result = await applyVoucher(voucherInput.trim(), selectedSubtotal)
      setVoucherMsg({ ok: result.valid, text: result.message })
      if (result.valid) setDiscount(result.discount, voucherInput.trim().toUpperCase())
    } catch {
      setVoucherMsg({ ok: false, text: t("cart.voucher_error") })
    } finally {
      setIsApplyingVoucher(false)
    }
  }

  const handleQtyInput = (productId: number, value: string) => {
    setQtyInputs(prev => ({ ...prev, [productId]: value }))
  }

  const handleQtyBlur = async (item: typeof items[0]) => {
    const raw = qtyInputs[item.product.id]
    if (raw === undefined) return
    const parsed = parseInt(raw, 10)
    if (!isNaN(parsed) && parsed > 0 && parsed !== item.quantity) {
      try {
        await updateItem(item.product.id, parsed, item.variantId)
      } catch {
        // error is surfaced via stockError in store
      }
    }
    setQtyInputs(prev => { const n = { ...prev }; delete n[item.product.id]; return n })
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-0 flex flex-col">
      <Navbar />

      {/* Stock Error Toast */}
      <AnimatePresence>
        {stockError && (
          <StockToast message={stockError} onClose={clearStockError} />
        )}
      </AnimatePresence>

      <div className="pt-24 md:pt-32 max-w-7xl w-full mx-auto px-4 md:px-8 flex-1">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">
              {t("cart.title")}<span className="text-[#548cfc]">.</span>
            </h1>
            {items.length > 0 && (
              <p className="text-foreground/50 mt-2 text-sm uppercase tracking-widest font-bold">
                {items.length} {t("cart.col_product").toLowerCase()} · {t("cart.selected").replace('{count}', String(selectedCount))}
              </p>
            )}
          </div>
          <Link href="/collections/shop-all-new" className="text-[11px] font-bold text-foreground/40 hover:text-foreground flex items-center gap-1.5 transition-colors uppercase tracking-widest">
            <ArrowRight size={14} className="rotate-180" /> {t("cart.continue")}
          </Link>
        </div>

        {items.length === 0 && !isLoading ? (
          /* ── Empty State ── */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32 gap-6 text-center border border-border rounded-[24px] bg-secondary/30"
          >
            <div className="w-24 h-24 rounded-full bg-border/30 flex items-center justify-center">
              <ShoppingBag size={40} className="text-foreground/20" />
            </div>
            <h2 className="text-2xl font-black text-foreground/40 uppercase tracking-[0.2em]">{t("cart.empty_title")}</h2>
            <p className="text-foreground/30 text-sm max-w-xs">{t("cart.empty_desc")}</p>
            <Link
              href="/collections/shop-all-new"
              className="mt-2 inline-flex items-center gap-2 bg-[#548cfc] text-white font-black px-8 py-4 rounded-[14px] uppercase tracking-widest hover:bg-black transition-all group shadow-lg shadow-[#548cfc]/20"
            >
              {t("cart.shop_now_btn")} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* ── Left: Items ── */}
            <div className="lg:col-span-8 space-y-3">
              {/* Header Row */}
              <div className="hidden md:grid grid-cols-12 text-[10px] uppercase tracking-[0.2em] text-foreground/40 font-black px-4 pb-3 border-b border-border">
                <span className="col-span-1" />
                <span className="col-span-5">{t("cart.col_product")}</span>
                <span className="col-span-2 text-center">{t("cart.col_price")}</span>
                <span className="col-span-2 text-center">{t("cart.col_qty")}</span>
                <span className="col-span-2 text-right">{t("cart.col_total")}</span>
              </div>

              <AnimatePresence>
                {isLoading
                  ? Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-28 rounded-[16px] bg-secondary animate-pulse border border-border" />
                  ))
                  : items.map((item, index) => {
                    const selected = item.isSelected !== false
                    const qtyDisplay = qtyInputs[item.product.id] ?? String(item.quantity)
                    return (
                      <motion.div
                        key={item.product.id}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0, transition: { delay: index * 0.04 } }}
                        exit={{ opacity: 0, x: -60, scale: 0.96 }}
                        className={`group grid grid-cols-12 gap-3 items-center rounded-[16px] p-4 border transition-all duration-200
                          ${selected
                            ? 'bg-card border-border hover:border-[#548cfc]/50 shadow-sm'
                            : 'bg-secondary/40 border-border/50 opacity-60'
                          }`}
                      >
                        {/* Checkbox */}
                        <div className="col-span-1 flex justify-center">
                          <button
                            onClick={() => toggleSelection(item.product.id)}
                            className={`w-5 h-5 rounded-[5px] border-2 flex items-center justify-center transition-all shrink-0
                              ${selected
                                ? 'bg-[#548cfc] border-[#548cfc]'
                                : 'bg-white border-border hover:border-[#548cfc]'
                              }`}
                          >
                            {selected && (
                              <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} viewBox="0 0 12 9" fill="none" className="w-3">
                                <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </motion.svg>
                            )}
                          </button>
                        </div>

                        {/* Product Info */}
                        <div className="col-span-12 md:col-span-5 flex items-center gap-4 pr-4">
                          <Link href={`/product/${item.product.id}`} className="w-20 h-20 rounded-[10px] overflow-hidden bg-secondary border border-border shrink-0 p-2 hover:scale-105 transition-transform">
                            <img
                              src={item.product.imageUrl || "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop"}
                              alt={item.product.productName}
                              className="w-full h-full object-contain"
                            />
                          </Link>
                          <div className="min-w-0">
                            <Link href={`/product/${item.product.id}`} className="font-bold text-foreground text-sm leading-snug line-clamp-2 hover:text-[#548cfc] transition-colors">
                              {item.product.productName}
                            </Link>
                            <span className="inline-block mt-1.5 px-2 py-0.5 rounded-[4px] bg-secondary text-foreground/40 text-[9px] font-mono uppercase font-bold tracking-widest border border-border">
                              {item.product.sku || `ID:${item.product.id}`}
                            </span>
                            {item.attributes && (
                              <p className="text-[10px] text-foreground/50 mt-1 font-medium">{item.attributes}</p>
                            )}
                          </div>
                        </div>

                        {/* Unit Price */}
                        <div className="col-span-4 md:col-span-2 text-center">
                          <p className="text-sm font-bold text-foreground/60">{formatPrice(item.product.price)}</p>
                        </div>

                        {/* Quantity */}
                        <div className="col-span-5 md:col-span-2 flex items-center justify-center">
                          <div className="flex items-center gap-1 bg-secondary border border-border rounded-full p-0.5">
                            <button
                              onClick={() => {
                                if (item.quantity > 1) updateItem(item.product.id, item.quantity - 1, item.variantId).catch(() => {})
                                else removeItem(item.product.id)
                              }}
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white hover:shadow transition-all text-foreground/50 hover:text-foreground"
                            >
                              <Minus size={11} strokeWidth={3} />
                            </button>
                            <input
                              type="number"
                              min={1}
                              value={qtyDisplay}
                              onChange={e => handleQtyInput(item.product.id, e.target.value)}
                              onBlur={() => handleQtyBlur(item)}
                              onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                              className="w-8 text-center text-sm font-black bg-transparent text-foreground focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button
                              onClick={() => updateItem(item.product.id, item.quantity + 1, item.variantId).catch(() => {})}
                              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white hover:shadow transition-all text-foreground/50 hover:text-foreground"
                            >
                              <Plus size={11} strokeWidth={3} />
                            </button>
                          </div>
                        </div>

                        {/* Subtotal + Delete */}
                        <div className="col-span-3 md:col-span-2 flex items-center justify-end gap-2">
                          <p className="text-foreground font-black text-sm">{formatPrice(item.product.price * item.quantity)}</p>
                          <button
                            onClick={() => removeItem(item.product.id)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/20 hover:text-red-500 hover:bg-red-50 transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </motion.div>
                    )
                  })
                }
              </AnimatePresence>

              {/* Clear Cart */}
              {items.length > 0 && (
                <div className="pt-4 flex justify-end border-t border-border">
                  {clearConfirm ? (
                    <div className="flex items-center gap-4 text-sm bg-red-50 border border-red-200 px-5 py-2.5 rounded-full">
                      <span className="text-red-600 text-xs font-bold uppercase tracking-widest">{t("cart.clear_confirm")}</span>
                      <div className="flex items-center gap-3 border-l border-red-200 pl-4">
                        <button onClick={() => { clearAllItems(); setClearConfirm(false) }} className="text-red-600 font-black hover:text-red-400 transition-colors uppercase tracking-widest text-[10px]">{t("cart.yes")}</button>
                        <button onClick={() => setClearConfirm(false)} className="text-foreground/40 hover:text-foreground transition-colors uppercase tracking-widest text-[10px] font-bold">{t("cart.no")}</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setClearConfirm(true)} className="text-foreground/30 hover:text-red-500 transition-colors text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                      <Trash2 size={14} /> {t("cart.clear_btn")}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* ── Right: Sticky Order Summary ── */}
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-32">
              {/* Voucher */}
              <div className="bg-card border border-border rounded-[20px] p-6 space-y-4 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-foreground flex items-center gap-2">
                  <Tag size={14} className="text-[#548cfc]" /> {t("cart.voucher_title")}
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={t("cart.voucher_placeholder")}
                    value={voucherInput}
                    onChange={e => { setVoucherInput(e.target.value.toUpperCase()); setVoucherMsg(null) }}
                    onKeyDown={e => e.key === "Enter" && handleApplyVoucher()}
                    className="flex-1 bg-secondary border border-border rounded-[10px] px-4 py-2.5 text-foreground text-sm placeholder:text-foreground/30 focus:outline-none focus:border-[#548cfc] font-mono tracking-widest transition-colors"
                  />
                  <button
                    onClick={handleApplyVoucher}
                    disabled={isApplyingVoucher || !voucherInput.trim()}
                    className="bg-[#548cfc] text-white font-black text-[10px] px-4 rounded-[10px] uppercase tracking-widest hover:bg-black transition-all disabled:opacity-50"
                  >
                    {isApplyingVoucher ? <Loader2 size={14} className="animate-spin" /> : t("cart.voucher_apply_btn")}
                  </button>
                </div>
                {voucherMsg && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className={`flex items-center gap-2 text-[11px] font-bold ${voucherMsg.ok ? "text-green-600" : "text-red-500"}`}>
                    {voucherMsg.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    {voucherMsg.text}
                  </motion.div>
                )}
                <div className="pt-3 border-t border-border">
                  <p className="text-[9px] text-foreground/30 uppercase tracking-[0.2em] font-bold mb-2">{t("cart.voucher_suggestions")}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["ATTACK10", "SAVE50K", "NEWUSER20"].map(code => (
                      <button key={code} onClick={() => setVoucherInput(code)} className="text-[9px] font-mono font-bold text-[#548cfc]/70 hover:text-[#548cfc] border border-[#548cfc]/20 hover:border-[#548cfc] px-2 py-1 rounded-[6px] transition-colors bg-[#548cfc]/5">
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-card border border-border rounded-[20px] p-6 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-foreground mb-5">{t("cart.summary_title")}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-foreground/50 text-[11px] font-bold uppercase tracking-widest">{t("cart.summary_subtotal").replace('{count}', String(selectedCount))}</span>
                    <span className="text-foreground font-bold">{formatPrice(selectedSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-foreground/50 text-[11px] font-bold uppercase tracking-widest">{t("cart.col_price")}</span>
                    {shippingFee === 0
                      ? <span className="text-[#548cfc] font-black uppercase tracking-widest text-[9px] bg-[#548cfc]/10 px-2 py-1 rounded-[4px]">{langCode === 'EN' ? 'Free' : 'Miễn phí'}</span>
                      : <span className="text-foreground font-bold">{formatPrice(shippingFee)}</span>
                    }
                  </div>
                  {shippingFee > 0 && (
                    <p className="text-[9px] text-[#548cfc] font-bold text-right">{t("cart.shipping_info").replace('{amount}', formatPrice(500000))}</p>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between text-sm items-center pt-1">
                      <span className="text-green-600 text-[11px] font-bold uppercase tracking-widest">
                        {langCode === 'EN' ? 'Discount' : 'Giảm giá'} {voucherCode && <span className="font-mono">({voucherCode})</span>}
                      </span>
                      <span className="text-green-600 font-bold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                </div>
                <div className="border-t border-border pt-5 mt-5 flex justify-between items-center">
                  <div>
                    <span className="text-foreground font-black uppercase tracking-[0.15em] text-[11px] block">{t("cart.total")}</span>
                    <span className="text-foreground/30 text-[9px] font-bold uppercase">{t("cart.vat_note")}</span>
                  </div>
                  <span className="text-[#548cfc] text-2xl font-black leading-none">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Checkout */}
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-3 bg-[#548cfc] text-white font-black uppercase tracking-[0.15em] py-5 rounded-[16px] hover:bg-black transition-all duration-300 text-sm group shadow-lg shadow-[#548cfc]/30"
              >
                <ShoppingCart size={18} strokeWidth={2.5} />
                {t("cart.checkout_btn")}
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-5 py-2 opacity-40">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" alt="Visa" className="h-3 grayscale" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/2560px-PayPal.svg.png" alt="PayPal" className="h-4 grayscale" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" alt="Mastercard" className="h-4 grayscale" />
              </div>
            </div>
          </div>
        )}

        {/* ── Cross-Sell Section ── */}
        {crossSellProducts.length > 0 && (
          <div className="mt-20 pb-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black uppercase tracking-tighter">
                {t("cart.cross_sell_title")}<span className="text-[#548cfc]">.</span>
              </h2>
              <Link href="/collections/shop-all-new" className="text-[11px] font-bold text-foreground/40 hover:text-foreground flex items-center gap-1.5 transition-colors uppercase tracking-widest">
                {t("cart.view_all")} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {crossSellProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }}
                >
                  <Link href={`/product/${product.id}`} className="group flex flex-col">
                    <div className="aspect-square bg-secondary border border-border rounded-[12px] flex items-center justify-center p-3 mb-3 overflow-hidden group-hover:border-[#548cfc]/30 transition-colors">
                      <img
                        src={product.imageUrl || 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop'}
                        alt={product.productName}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-[11px] text-foreground/80 leading-tight line-clamp-2 mb-1 font-medium">{product.productName}</p>
                    <p className="text-[11px] text-[#548cfc] font-black">{formatPrice(product.price)}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  )
}
