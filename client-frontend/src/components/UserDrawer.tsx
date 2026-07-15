"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, User, Settings, ShoppingBag, CreditCard, Star, LogOut, ChevronRight, Bell, ShieldCheck, ArrowRight } from "lucide-react"
import { useAuthStore } from "@/store/authStore"
import Link from "next/link"
import { logout as apiLogout } from "@/lib/api"
import { useCartStore } from "@/store/cartStore"
import { useTranslation } from "@/lib/i18n/useTranslation"

export function UserDrawer() {
  const { t } = useTranslation()
  const { user, isDrawerOpen, closeDrawer, logout } = useAuthStore()

  const handleLogout = async () => {
    await apiLogout()
    logout()
    await useCartStore.getState().fetchCart()
    closeDrawer()
  }

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="user-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110]"
          />

          {/* Drawer Panel */}
          <motion.div
            key="user-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
            className="fixed top-0 right-0 h-full w-full max-w-[400px] bg-white z-[111] flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.1)] overflow-hidden"
          >
            {/* Header / Profile Info */}
            <div className="relative pt-12 pb-8 px-8 bg-black text-white overflow-hidden">
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#548cfc]/20 rounded-full -mr-20 -mt-20 blur-3xl" />
                
                <button 
                    onClick={closeDrawer}
                    className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all active:scale-90"
                >
                    <X size={20} />
                </button>

                <div className="flex items-center gap-5 relative z-10">
                    <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-[#548cfc] to-[#2d5dbb] p-1 shadow-xl shadow-[#548cfc]/20">
                        <div className="w-full h-full rounded-[20px] bg-white flex items-center justify-center text-3xl font-black text-[#548cfc] uppercase italic">
                            {user?.username?.charAt(0)}
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="bg-[#548cfc] text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
                                <ShieldCheck size={10} /> {user?.role || "Member"}
                            </span>
                        </div>
                        <h2 className="text-2xl font-black uppercase tracking-tighter italic leading-none">{user?.username}</h2>
                        <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">{user?.email || t('user_drawer.no_email')}</p>
                    </div>
                </div>
            </div>

            {/* Quick Stats Dashboard */}
            <div className="grid grid-cols-3 border-b border-black/5 bg-black/[0.02]">
                <div className="p-6 text-center border-r border-black/5">
                    <p className="text-[10px] font-black text-black/30 uppercase tracking-widest mb-1">{t('user_drawer.points')}</p>
                    <div className="flex items-center justify-center gap-1 text-[#548cfc]">
                        <Star size={14} fill="currentColor" />
                        <span className="font-black italic">1,250</span>
                    </div>
                </div>
                <div className="p-6 text-center border-r border-black/5">
                    <p className="text-[10px] font-black text-black/30 uppercase tracking-widest mb-1">{t('user_drawer.balance')}</p>
                    <div className="flex items-center justify-center gap-1 text-black">
                        <span className="font-black italic text-sm">0đ</span>
                    </div>
                </div>
                <div className="p-6 text-center">
                    <p className="text-[10px] font-black text-black/30 uppercase tracking-widest mb-1">{t('user_drawer.orders')}</p>
                    <div className="flex items-center justify-center gap-1 text-black">
                        <span className="font-black italic text-sm">08</span>
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                <p className="px-4 text-[10px] font-black text-black/20 uppercase tracking-[0.3em] mb-4">{t('user_drawer.title')}</p>
                
                {[
                    { icon: User, label: "user_drawer.profile", sub: "user_drawer.profile_sub", href: "/profile" },
                    { icon: ShoppingBag, label: "user_drawer.order_history", sub: "user_drawer.order_history_sub", href: "/profile/orders" },
                    { icon: CreditCard, label: "user_drawer.payments", sub: "user_drawer.payments_sub", href: "/payments" },
                    { icon: Bell, label: "user_drawer.notifications", sub: "user_drawer.notifications_sub", count: 3, href: "/notifications" },
                    { icon: Settings, label: "user_drawer.settings", sub: "user_drawer.settings_sub", href: "/settings" },
                ].map((item, idx) => (
                    <Link 
                        key={idx}
                        href={item.href}
                        onClick={closeDrawer}
                        className="group flex items-center justify-between p-4 rounded-[20px] hover:bg-black/[0.03] transition-all border border-transparent hover:border-black/5"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-[16px] bg-black/[0.04] flex items-center justify-center text-black/40 group-hover:text-[#548cfc] group-hover:bg-[#548cfc]/10 transition-all">
                                <item.icon size={20} strokeWidth={2.5} />
                            </div>
                            <div>
                                <p className="text-sm font-black uppercase tracking-tight text-black/80">{t(item.label)}</p>
                                <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest">{t(item.sub)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {item.count && (
                                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-lg shadow-red-500/20">{item.count}</span>
                            )}
                            <ChevronRight size={16} className="text-black/10 group-hover:text-black/30 transition-all" />
                        </div>
                    </Link>
                ))}
            </div>

            {/* Footer / Logout */}
            <div className="p-8 border-t border-black/5 bg-white">
                <button 
                    onClick={handleLogout}
                    className="w-full group flex items-center justify-between p-5 rounded-[24px] bg-red-500 text-white font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-red-500/10 hover:shadow-black/10 active:scale-[0.98]"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                            <LogOut size={16} strokeWidth={3} />
                        </div>
                        <span>{t('user_drawer.logout')}</span>
                    </div>
                    <ArrowRight size={20} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <p className="text-center text-[10px] font-bold text-black/20 uppercase tracking-[0.2em] mt-6">Kyubee Store v2.1.0 • Secure Session</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
