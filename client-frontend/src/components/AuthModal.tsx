"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Mail, Lock, User, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react"
import { useAuthStore } from "@/store/authStore"
import { useCartStore } from "@/store/cartStore"
import { login, register } from "@/lib/api"
import { useTranslation } from "@/lib/i18n/useTranslation"

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { t } = useTranslation()
  const [isLogin, setIsLogin] = React.useState(true)
  const [showPassword, setShowPassword] = React.useState(false)
  const [formData, setFormData] = React.useState({ username: "", password: "", email: "" })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const setUser = useAuthStore((state) => state.setUser)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      if (isLogin) {
        const user = await login({ username: formData.username, password: formData.password })
        setUser(user)
        await useCartStore.getState().fetchCart()
        onClose()
      } else {
        await register({ 
          username: formData.username, 
          password: formData.password,
          email: formData.email 
        })
        setSuccess(t("auth.success_register"))
        setIsLogin(true)
        setFormData({ ...formData, password: "" })
      }
    } catch (err: any) {
      setError(err.message || (isLogin ? t("auth.failed_login") : t("auth.failed_register")))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="w-full max-w-md bg-white overflow-hidden rounded-[24px] relative shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/20"
          >
            {/* Design Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#548cfc]/5 rounded-full -mr-16 -mt-16 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#548cfc]/5 rounded-full -ml-16 -mb-16 blur-3xl" />

            <div className="p-10 relative">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <motion.h2 
                    key={isLogin ? "login" : "register"}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-4xl font-black tracking-tighter text-black mb-2 uppercase italic"
                  >
                    {isLogin ? t("auth.login_title") : t("auth.register_title")}
                    <span className="text-[#548cfc]">.</span>
                  </motion.h2>
                  <p className="text-black/40 text-sm font-bold uppercase tracking-widest">
                    {isLogin ? t("auth.welcome_back") : t("auth.join_community")}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2.5 hover:bg-black/5 rounded-full transition-all text-black/20 hover:text-black border border-transparent hover:border-black/5 active:scale-90"
                >
                  <X size={20} />
                </button>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mb-6 p-4 bg-red-500/5 border border-red-500/10 rounded-[16px] text-red-500 text-xs font-bold uppercase tracking-wider"
                >
                  {error}
                </motion.div>
              )}

              {success && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mb-6 p-4 bg-green-500/5 border border-green-500/10 rounded-[16px] text-green-600 text-xs font-bold uppercase tracking-wider"
                >
                  {success}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em] ml-1">{t("auth.username_label")}</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 group-focus-within:text-[#548cfc] transition-colors" size={18} />
                    <input
                      type="text"
                      placeholder={t("auth.username_placeholder")}
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full bg-black/5 border-2 border-transparent rounded-[16px] py-4 pl-12 pr-4 text-black font-bold placeholder:text-black/10 focus:outline-none focus:border-[#548cfc] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em] ml-1">{t("auth.email")}</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 group-focus-within:text-[#548cfc] transition-colors" size={18} />
                      <input
                        type="email"
                        placeholder={t("auth.email_placeholder")}
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-black/5 border-2 border-transparent rounded-[16px] py-4 pl-12 pr-4 text-black font-bold placeholder:text-black/10 focus:outline-none focus:border-[#548cfc] focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em]">{t("auth.password")}</label>
                    {isLogin && (
                      <button type="button" className="text-[10px] font-black text-[#548cfc] uppercase tracking-wider hover:underline">
                        {t("auth.forgot_password_btn")}
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 group-focus-within:text-[#548cfc] transition-colors" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-black/5 border-2 border-transparent rounded-[16px] py-4 pl-12 pr-12 text-black font-bold placeholder:text-black/10 focus:outline-none focus:border-[#548cfc] focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-black/20 hover:text-black transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#548cfc] text-white font-black py-5 rounded-[16px] flex items-center justify-center space-x-3 hover:bg-black active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none mt-6 shadow-xl shadow-[#548cfc]/20"
                >
                  {loading ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <>
                      <span className="tracking-widest">{isLogin ? t("auth.confirm_login_btn") : t("auth.create_account_btn")}</span>
                      <ArrowRight size={20} strokeWidth={3} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-black/5 text-center">
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="group inline-flex items-center space-x-2"
                >
                  <span className="text-black/40 text-[11px] font-bold uppercase tracking-wider">
                    {isLogin ? t("auth.no_account_text") : t("auth.have_account_text")}
                  </span>
                  <span className="text-[#548cfc] text-[11px] font-black uppercase tracking-wider group-hover:underline">
                    {isLogin ? t("auth.register_now_btn") : t("auth.back_to_login_btn")}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
