"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ArrowLeft, CreditCard, Truck, MapPin, 
  Phone, User as UserIcon, ShieldCheck, 
  ChevronRight, ShoppingBag, Loader2,
  Check, Wallet, QrCode, Banknote
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/store/cartStore"
import { 
  getShippingMethods, calculateShippingFee, createOrder, getMe,
  createMomoPayment, createVnPayPayment 
} from "@/lib/api"
import { OrderSuccessModal } from "@/components/OrderSuccessModal"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"

type PaymentMethod = 'COD' | 'MOMO' | 'VNPAY'

const PAYMENT_METHODS: { id: PaymentMethod; label: string; sub: string; icon: React.ReactNode; color: string; available: boolean }[] = [
  {
    id: 'COD',
    label: 'Thanh toán khi nhận hàng',
    sub: 'Trả tiền mặt cho shipper',
    icon: <Banknote size={24} />,
    color: '#22c55e',
    available: true,
  },
  {
    id: 'MOMO',
    label: 'Ví MoMo',
    sub: 'Thanh toán qua ứng dụng MoMo',
    icon: <Wallet size={24} />,
    color: '#ae2070',
    available: true,
  },
  {
    id: 'VNPAY',
    label: 'VNPay',
    sub: 'Thẻ nội địa / Internet Banking',
    icon: <QrCode size={24} />,
    color: '#1a73e8',
    available: true,
  },
]

export default function CheckoutPage() {
  const { t, langCode } = useTranslation()
  const router = useRouter()
  const { items, subtotal, selectedSubtotal, discount, clearAllItems } = useCartStore()
  
  // Only bill & show items that are selected (isSelected !== false)
  const selectedItems = items.filter(i => i.isSelected !== false)
  
  const [isLoading, setIsLoading] = React.useState(false)
  const [isPlacingOrder, setIsPlacingOrder] = React.useState(false)
  const [shippingMethods, setShippingMethods] = React.useState<any[]>([])
  const [selectedMethod, setSelectedMethod] = React.useState<any>(null)
  const [shippingFee, setShippingFee] = React.useState(0)
  const [user, setUser] = React.useState<any>(null)
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('COD')
  
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    address: "",
  })

  // Field-level validation errors
  const [formErrors, setFormErrors] = React.useState<{
    name?: string
    phone?: string
    address?: string
    shippingMethod?: string
  }>({})
  
  const [submitAttempted, setSubmitAttempted] = React.useState(false)
  
  const [successData, setSuccessData] = React.useState<{ isOpen: boolean; orderId: string; total: number }>({
    isOpen: false,
    orderId: "",
    total: 0
  })

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n)

  React.useEffect(() => {
    if (items.length === 0 && !successData.isOpen) {
      router.push("/cart")
      return
    }
    if (selectedItems.length === 0 && !successData.isOpen) {
      router.push("/cart")
      return
    }

    const loadData = async () => {
      setIsLoading(true)
      try {
        const [methods, me] = await Promise.all([getShippingMethods(), getMe()])
        setShippingMethods(methods)
        if (methods.length > 0) {
          setSelectedMethod(methods[0])
          fetchShippingFee(methods[0].id)
        }
        if (me) {
          setUser(me)
          setFormData(prev => ({
            ...prev,
            name: me.username || "",
            phone: me.phone || "",
            address: me.address || ""
          }))
        }
      } catch (error) {
        console.error("Failed to load checkout data", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const fetchShippingFee = async (methodId: number) => {
    const fee = await calculateShippingFee(methodId, selectedSubtotal - discount)
    setShippingFee(fee)
  }

  const handleMethodChange = (method: any) => {
    setSelectedMethod(method)
    fetchShippingFee(method.id)
    if (formErrors.shippingMethod) {
      setFormErrors(prev => ({ ...prev, shippingMethod: undefined }))
    }
  }

  // Update a field and clear its error
  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const errors: typeof formErrors = {}
    const nameVal = formData.name.trim()
    const phoneVal = formData.phone.trim()
    const addressVal = formData.address.trim()

    if (!nameVal) {
      errors.name = t("checkout.error_name_empty")
    } else if (nameVal.length < 2) {
      errors.name = t("checkout.error_name_short")
    }

    if (!phoneVal) {
      errors.phone = t("checkout.error_phone_empty")
    } else if (!/^(0[3-9]\d{8})$/.test(phoneVal.replace(/\s/g, ''))) {
      errors.phone = t("checkout.error_phone_invalid")
    }

    if (!addressVal) {
      errors.address = t("checkout.error_address_empty")
    } else if (addressVal.length < 10) {
      errors.address = t("checkout.error_address_short")
    }

    if (!selectedMethod) {
      errors.shippingMethod = t("checkout.error_carrier_empty")
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitAttempted(true)
    if (!validateForm()) return

    setIsPlacingOrder(true)
    try {
      // 1. Tạo đơn hàng trước
      const orderPayload = {
        shippingName: formData.name,
        shippingPhone: formData.phone,
        shippingAddress: formData.address,
        carrier: selectedMethod.name,
        shippingFee: shippingFee,
        userId: user?.id
      }
      const orderRes = await createOrder(orderPayload)
      
      if (orderRes.error) {
        alert(orderRes.error)
        return
      }

      const orderId = orderRes.orderId?.toString() || "0"
      const finalTotal = selectedSubtotal - discount + shippingFee

      // 2. Xử lý theo phương thức thanh toán
      if (paymentMethod === 'COD') {
        setSuccessData({ isOpen: true, orderId, total: finalTotal })
        clearAllItems()
        return
      }

      if (paymentMethod === 'MOMO') {
        const momoRes = await createMomoPayment({
          orderId,
          amount: finalTotal,
          orderInfo: `Thanh toan don hang ${orderId} - Kyubee`,
          customerEmail: user?.email || "customer@example.com"
        })
        if (momoRes.error || !momoRes.payUrl) {
          alert(momoRes.error || "Không tạo được link MoMo")
          return
        }
        clearAllItems()
        window.location.href = momoRes.payUrl
        return
      }

      if (paymentMethod === 'VNPAY') {
        const vnpayRes = await createVnPayPayment({
          orderId,
          amount: finalTotal,
          orderInfo: `Thanh toan don hang ${orderId} - Kyubee`,
          customerEmail: user?.email || "customer@example.com"
        })
        if (vnpayRes.error || !vnpayRes.paymentUrl) {
          alert(vnpayRes.error || "Không tạo được link VNPay")
          return
        }
        clearAllItems()
        window.location.href = vnpayRes.paymentUrl
        return
      }

    } catch (error) {
      alert(t("checkout.error_failed_order"))
    } finally {
      setIsPlacingOrder(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 size={40} className="text-[#548cfc] animate-spin" />
        <p className="text-foreground/50 font-bold uppercase tracking-widest text-sm">{t("checkout.loading")}</p>
      </div>
    )
  }

  const finalTotal = selectedSubtotal - discount + shippingFee

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <OrderSuccessModal 
        isOpen={successData.isOpen} 
        onClose={() => router.push("/")}
        orderId={successData.orderId}
        total={successData.total}
      />

      {/* Sticky Checkout Header */}
      <div className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 mt-[64px] md:mt-[72px]">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/cart" className="flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold text-xs uppercase tracking-widest">{t("ui.cart")}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#548cfc]" />
            <h1 className="text-sm font-black uppercase tracking-widest">{t("checkout.title")}</h1>
          </div>
          <div className="w-24" />
        </div>
      </div>

      <main className="container mx-auto px-4 py-10 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left: Forms */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Shipping Info */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#548cfc]/10 border border-[#548cfc]/20 flex items-center justify-center text-[#548cfc]">
                  <MapPin size={20} />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight">{t("checkout.shipping_header")}</h2>
              </div>
              <div className="bg-card border border-border rounded-[12px] p-8 space-y-5 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground/50 uppercase tracking-widest">{t("checkout.fullname")} <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <UserIcon size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 ${formErrors.name ? 'text-red-400' : 'text-foreground/50'}`} />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder={t("checkout.fullname_placeholder")}
                        className={`w-full bg-secondary border rounded-[12px] py-4 pl-12 pr-4 text-sm outline-none transition-all text-foreground placeholder:text-foreground/20
                          ${formErrors.name ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-border focus:border-[#548cfc]'}`}
                      />
                    </div>
                    {formErrors.name && (
                      <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] text-red-500 font-bold flex items-center gap-1">
                        <span>⚠</span> {formErrors.name}
                      </motion.p>
                    )}
                  </div>
                  {/* Phone */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-foreground/50 uppercase tracking-widest">{t("checkout.phone")} <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Phone size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 ${formErrors.phone ? 'text-red-400' : 'text-foreground/50'}`} />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        placeholder="0987654321"
                        className={`w-full bg-secondary border rounded-[12px] py-4 pl-12 pr-4 text-sm outline-none transition-all text-foreground placeholder:text-foreground/20
                          ${formErrors.phone ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-border focus:border-[#548cfc]'}`}
                      />
                    </div>
                    {formErrors.phone && (
                      <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] text-red-500 font-bold flex items-center gap-1">
                        <span>⚠</span> {formErrors.phone}
                      </motion.p>
                    )}
                  </div>
                </div>
                {/* Address */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground/50 uppercase tracking-widest">{t("checkout.address")} <span className="text-red-500">*</span></label>
                  <textarea
                    rows={3}
                    value={formData.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder={t("checkout.address_placeholder")}
                    className={`w-full bg-secondary border rounded-[12px] py-4 px-4 text-sm outline-none transition-all resize-none text-foreground placeholder:text-foreground/20
                      ${formErrors.address ? 'border-red-400 focus:border-red-500 bg-red-50/30' : 'border-border focus:border-[#548cfc]'}`}
                  />
                  {formErrors.address && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] text-red-500 font-bold flex items-center gap-1">
                      <span>⚠</span> {formErrors.address}
                    </motion.p>
                  )}
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[12px] bg-[#548cfc]/10 border border-[#548cfc]/20 flex items-center justify-center text-[#548cfc]">
                    <Truck size={20} />
                  </div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{t("checkout.carrier_header")} <span className="text-red-500">*</span></h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {shippingMethods.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => handleMethodChange(method)}
                      className={`relative p-6 rounded-[12px] border text-left transition-all shadow-sm ${
                        selectedMethod?.id === method.id 
                          ? 'bg-[#548cfc]/5 border-[#548cfc]' 
                          : formErrors.shippingMethod
                            ? 'bg-card border-red-300 hover:border-red-400'
                            : 'bg-card border-border hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-black uppercase tracking-wide">{method.name}</span>
                        {selectedMethod?.id === method.id && (
                          <div className="w-5 h-5 rounded-full bg-[#548cfc] flex items-center justify-center">
                            <Check size={12} className="text-white stroke-[3px]" />
                          </div>
                        )}
                      </div>
                      <p className="text-foreground/50 text-xs">{t("checkout.estimated_time")}</p>
                      <p className="text-[#548cfc] font-bold mt-4 text-sm">
                        {selectedSubtotal - discount >= 500000 ? (langCode === 'EN' ? 'FREE' : 'MIỄN PHÍ') : formatPrice(method.baseFee)}
                      </p>
                    </button>
                  ))}
                </div>
                {formErrors.shippingMethod && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] text-red-500 font-bold flex items-center gap-1">
                    <span>⚠</span> {formErrors.shippingMethod}
                  </motion.p>
                )}
              </div>
            </section>

            {/* Payment Method */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#548cfc]/10 border border-[#548cfc]/20 flex items-center justify-center text-[#548cfc]">
                  <CreditCard size={20} />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight">{t("checkout.payment_header")}</h2>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {PAYMENT_METHODS.map((pm) => (
                  <motion.button
                    key={pm.id}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`relative w-full p-5 rounded-[12px] border text-left transition-all flex items-center gap-5 ${
                      paymentMethod === pm.id
                        ? 'border-2 bg-card shadow-md'
                        : 'border-border bg-card hover:border-foreground/20'
                    }`}
                    style={{
                      borderColor: paymentMethod === pm.id ? pm.color : undefined,
                      boxShadow: paymentMethod === pm.id ? `0 4px 20px ${pm.color}20` : undefined,
                    }}
                  >
                    {/* Icon */}
                    <div
                      className="w-14 h-14 rounded-[12px] flex items-center justify-center shrink-0 transition-all"
                      style={{
                        backgroundColor: paymentMethod === pm.id ? `${pm.color}18` : 'var(--secondary)',
                        color: paymentMethod === pm.id ? pm.color : 'var(--foreground)',
                        opacity: paymentMethod === pm.id ? 1 : 0.5,
                      }}
                    >
                      {pm.icon}
                    </div>

                    {/* Label */}
                    <div className="flex-1 min-w-0">
                      <span className="block text-sm font-black uppercase tracking-wide text-foreground">{t(`checkout.${pm.id.toLowerCase()}_label`)}</span>
                      <span className="text-foreground/40 text-[11px] font-bold">{t(`checkout.${pm.id.toLowerCase()}_sub`)}</span>
                    </div>

                    {/* Radio */}
                    <div
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                      style={{
                        borderColor: paymentMethod === pm.id ? pm.color : 'var(--border)',
                        backgroundColor: paymentMethod === pm.id ? pm.color : 'transparent',
                      }}
                    >
                      {paymentMethod === pm.id && (
                        <Check size={13} className="text-white stroke-[3px]" />
                      )}
                    </div>

                    {/* Tooltip */}
                    {paymentMethod === pm.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute top-3 right-14 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${pm.color}20`, color: pm.color }}
                      >
                        {t("checkout.selected_badge")}
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Info box for online payment */}
              <AnimatePresence>
                {(paymentMethod === 'MOMO' || paymentMethod === 'VNPAY') && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-start gap-3 bg-blue-500/5 border border-blue-500/20 rounded-[12px] p-4"
                  >
                    <ShieldCheck size={16} className="text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium leading-relaxed">
                      {t("checkout.online_payment_notice").replace('{method}', paymentMethod === 'MOMO' ? 'MoMo' : 'VNPay')}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-32 space-y-6">
              <div className="bg-card border border-border rounded-[12px] p-8 space-y-8 shadow-2xl overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#548cfc]/5 blur-[60px] -z-10" />

                <div className="flex items-center gap-3 pb-2 border-b border-border">
                  <ShoppingBag size={20} className="text-[#548cfc]" />
                  <h3 className="text-lg font-black uppercase tracking-widest">{t("checkout.summary_header")}</h3>
                </div>

                {/* Items - only show selected */}
                <div className="space-y-5 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                  {selectedItems.length === 0 && (
                    <p className="text-foreground/30 text-xs font-bold text-center py-4">{t("checkout.no_items_selected")}</p>
                  )}
                  {selectedItems.map((item) => (
                    <div key={item.product.id} className="flex gap-4">
                      <div className="w-16 h-16 rounded-[8px] bg-secondary border border-border shrink-0 overflow-hidden flex items-center justify-center">
                        <img
                          src={item.product.imageUrl || "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?q=80&w=200&auto=format&fit=crop"}
                          alt={item.product.productName}
                          className="w-[90%] h-[90%] object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="text-sm font-bold truncate">{item.product.productName}</p>
                        {item.attributes && (
                          <p className="text-foreground/40 text-[10px] font-medium truncate">{item.attributes}</p>
                        )}
                        <p className="text-foreground/50 text-xs font-bold mt-1">x{item.quantity} • {formatPrice(item.product.price)}</p>
                      </div>
                      <div className="text-right flex flex-col justify-center">
                        <p className="text-sm font-black">{formatPrice(item.product.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Costs */}
                <div className="space-y-4 pt-6 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground/50 font-bold uppercase tracking-wider text-sm">{t("checkout.subtotal")}</span>
                    <div className="text-right">
                      <span className="font-bold text-sm">{formatPrice(selectedSubtotal)}</span>
                      <span className="block text-[9px] text-foreground/30 font-bold uppercase tracking-widest">{t("checkout.items_count").replace('{count}', String(selectedItems.length))}</span>
                    </div>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#548cfc] font-bold uppercase tracking-wider">{t("checkout.discount")}</span>
                      <span className="text-[#548cfc] font-bold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/50 font-bold uppercase tracking-wider">{t("checkout.shipping_fee")}</span>
                    <span className={shippingFee === 0 ? "text-[#548cfc] font-bold" : "font-bold"}>
                      {shippingFee === 0 ? (langCode === 'EN' ? 'FREE' : 'MIỄN PHÍ') : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="pt-6 pb-2 border-t border-border mt-4">
                    <div className="flex justify-between items-end">
                      <span className="text-lg font-black uppercase tracking-[3px]">{t("checkout.total")}</span>
                      <span className="text-3xl font-black text-[#548cfc]">{formatPrice(finalTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment badge */}
                {paymentMethod !== 'COD' && (
                  <motion.div
                    key={paymentMethod}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-3 rounded-[10px] border"
                    style={{
                      backgroundColor: `${PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color}0d`,
                      borderColor: `${PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color}30`,
                    }}
                  >
                    <div style={{ color: PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color }}>
                      {PAYMENT_METHODS.find(p => p.id === paymentMethod)?.icon}
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest" style={{ color: PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color }}>
                        {PAYMENT_METHODS.find(p => p.id === paymentMethod)?.label}
                      </p>
                      <p className="text-[10px] text-foreground/50 font-bold">{t("checkout.title")}</p>
                    </div>
                  </motion.div>
                )}

                {/* Submit */}
                <button
                  disabled={isPlacingOrder}
                  onClick={handleSubmit}
                  className="w-full font-black text-lg py-5 rounded-[12px] hover:opacity-90 transition-all flex items-center justify-center gap-3 group uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  style={{
                    backgroundColor: PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color || '#548cfc',
                    color: 'white',
                    boxShadow: `0 8px 25px ${PAYMENT_METHODS.find(p => p.id === paymentMethod)?.color || '#548cfc'}40`,
                  }}
                >
                  {isPlacingOrder ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <>
                      {paymentMethod === 'COD' ? t("checkout.place_order_btn") : t("checkout.pay_via_btn").replace('{method}', paymentMethod === 'MOMO' ? 'MoMo' : 'VNPay')}
                      <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-foreground/40 text-center uppercase font-black tracking-widest leading-relaxed">
                  {t("checkout.terms_agree")}
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 12px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--foreground); opacity: 0.2; }
      `}</style>
    </div>
  )
}
