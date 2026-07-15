"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Package, ArrowRight, X, ExternalLink } from "lucide-react"
import Link from "next/link"

interface OrderSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  orderId: string
  total: number
}

export function OrderSuccessModal({ isOpen, onClose, orderId, total }: OrderSuccessModalProps) {
  const formatPrice = (n: number) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n)

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-card border border-border rounded-[12px] overflow-hidden shadow-2xl"
          >
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#548cfc]/20 blur-[80px] -z-10" />

            {/* Header / Success Icon */}
            <div className="pt-10 pb-6 flex flex-col items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                className="w-20 h-20 rounded-full bg-[#548cfc] flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(84,140,252,0.4)]"
              >
                <Check size={40} className="text-white stroke-[3px]" />
              </motion.div>
              <h2 className="text-2xl font-black uppercase tracking-tighter text-foreground">
                Đặt hàng thành công!
              </h2>
              <p className="text-foreground/50 mt-2 text-sm">
                Cảm ơn bạn đã tin dùng sản phẩm của <span className="text-[#548cfc] font-bold">Kyubee</span>
              </p>
            </div>

            {/* Order Info Summary */}
            <div className="px-8 pb-8 space-y-4">
              <div className="bg-secondary border border-border rounded-2xl p-5 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground/50">Mã đơn hàng</span>
                  <span className="text-foreground font-mono font-bold select-all bg-foreground/5 px-2 py-1 rounded">#{orderId}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground/50">Tổng thanh toán</span>
                  <span className="text-[#548cfc] font-black text-lg">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground/50">Trạng thái</span>
                  <span className="bg-yellow-500/10 text-yellow-600 text-xs font-bold px-2 py-0.5 rounded-full border border-yellow-500/20">
                    Chờ thanh toán
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="w-full flex items-center justify-center gap-2 bg-secondary border border-border text-foreground text-sm font-bold py-4 rounded-xl hover:bg-secondary/80 transition-all uppercase tracking-wide"
                >
                  Đóng
                </button>
                <Link
                  href="/profile/orders"
                  className="w-full flex items-center justify-center gap-2 bg-[#548cfc] text-white text-sm font-black py-4 rounded-[12px] hover:bg-black transition-all uppercase tracking-wide group shadow-lg shadow-[#548cfc]/20"
                >
                  Đơn hàng <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Extra Info */}
              <p className="text-[10px] text-foreground/40 text-center uppercase tracking-widest font-bold pt-2">
                Thông tin chi tiết đã được gửi về email của bạn
              </p>
            </div>

            {/* Close Button UI */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/50 hover:text-foreground transition-colors border border-border"
            >
              <X size={18} />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
