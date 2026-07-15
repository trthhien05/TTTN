'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { useWishlistStore } from '@/store/wishlistStore'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useTranslation } from '@/lib/i18n/useTranslation'
import { X, ShoppingBag, Heart, Check, AlertCircle } from 'lucide-react'
import { FaFacebookF, FaTwitter, FaWhatsapp, FaPinterestP } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { Product } from '@/lib/api'

export default function WishlistPage() {
  const { t, langCode } = useTranslation()
  const { wishlistItems, removeItem } = useWishlistStore()
  const { addItem } = useCartStore()
  const { isAuthenticated } = useAuthStore()
  
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [toastType, setToastType] = useState<'success' | 'info'>('success')
  const [shareUrl, setShareUrl] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.origin + '/wishlist')
    }
  }, [])

  const triggerToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToastMessage(message)
    setToastType(type)
    setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }

  const handleAddToCart = async (product: Product) => {
    try {
      await addItem({ id: product.id, quantity: 1 })
      triggerToast(t('wishlist.added_to_cart') || 'Đã thêm vào giỏ hàng!', 'success')
    } catch (error) {
      console.error(error)
      triggerToast('Không thể thêm sản phẩm vào giỏ hàng!', 'info')
    }
  }

  const handleRemove = (productId: number) => {
    removeItem(productId)
    triggerToast(t('wishlist.removed_from_wishlist') || 'Đã xóa khỏi danh sách yêu thích!', 'success')
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
  }

  // Social Share handlers
  const shareTitle = langCode === 'EN' ? 'My Wishlist at Kyubee' : 'Danh sách yêu thích của tôi tại Kyubee'
  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`,
    email: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareUrl)}`,
    pinterest: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&description=${encodeURIComponent(shareTitle)}`
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <Navbar />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.08)] border backdrop-blur-md ${
              toastType === 'success' 
                ? 'bg-neutral-900 border-neutral-800 text-white' 
                : 'bg-red-500 border-red-400 text-white'
            }`}
          >
            {toastType === 'success' ? <Check size={16} className="text-green-400" /> : <AlertCircle size={16} />}
            <span className="text-xs font-bold uppercase tracking-wider">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 w-full">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h1 className="text-3xl md:text-4xl font-black text-neutral-900 uppercase tracking-tight mb-4">
            {t('wishlist.title')}
          </h1>

          {/* Login prompt if guest */}
          {!isAuthenticated && (
            <p className="text-xs md:text-sm text-neutral-500 font-semibold tracking-wide mb-6">
              {langCode === 'EN' ? (
                <>
                  To save your wishlist please{' '}
                  <Link href="/profile" className="underline text-neutral-900 hover:text-blue-600 transition-colors">
                    login
                  </Link>{' '}
                  Or{' '}
                  <Link href="/profile" className="underline text-neutral-900 hover:text-blue-600 transition-colors">
                    sign up
                  </Link>
                  .
                </>
              ) : (
                <>
                  Để lưu danh sách yêu thích của bạn, vui lòng{' '}
                  <Link href="/profile" className="underline text-neutral-900 hover:text-blue-600 transition-colors">
                    đăng nhập
                  </Link>{' '}
                  hoặc{' '}
                  <Link href="/profile" className="underline text-neutral-900 hover:text-blue-600 transition-colors">
                    đăng ký
                  </Link>
                  .
                </>
              )}
            </p>
          )}

          {/* Social Share section */}
          {wishlistItems.length > 0 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <span className="text-xs font-black text-neutral-400 uppercase tracking-widest">
                {t('wishlist.share')}:
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={shareLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white flex items-center justify-center text-neutral-600 transition-all duration-300"
                >
                  <FaFacebookF size={12} />
                </a>
                <a
                  href={shareLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white flex items-center justify-center text-neutral-600 transition-all duration-300"
                >
                  <FaTwitter size={12} />
                </a>
                <a
                  href={shareLinks.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white flex items-center justify-center text-neutral-600 transition-all duration-300"
                >
                  <FaWhatsapp size={13} />
                </a>
                <a
                  href={shareLinks.pinterest}
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white flex items-center justify-center text-neutral-600 transition-all duration-300"
                >
                  <FaPinterestP size={12} />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Wishlist Items Grid */}
        {wishlistItems.length === 0 ? (
          <div className="text-center py-24 bg-white border border-neutral-100 rounded-2xl p-8 max-w-md mx-auto shadow-sm">
            <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-400">
              <Heart size={28} />
            </div>
            <h2 className="text-sm font-black uppercase text-neutral-900 tracking-wider mb-2">
              {t('wishlist.empty')}
            </h2>
            <p className="text-xs text-neutral-500 font-semibold mb-8">
              {langCode === 'EN'
                ? 'Explore our premium products and add them to your wishlist!'
                : 'Khám phá các sản phẩm nổi bật của chúng tôi và thêm chúng vào danh sách yêu thích!'}
            </p>
            <Link
              href="/collections/all"
              className="inline-block bg-black hover:bg-neutral-800 text-white text-[11px] font-black uppercase tracking-widest py-3.5 px-8 rounded-lg transition-colors cursor-pointer"
            >
              {langCode === 'EN' ? 'Explore Shop' : 'Khám phá cửa hàng'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {wishlistItems.map((product) => {
              const isHE = product.productName.toLowerCase().includes('he') || product.productName.toLowerCase().includes('magnetic')
              return (
                <div
                  key={product.id}
                  className="relative bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm group hover:shadow-md transition-all duration-300 flex flex-col h-full"
                >
                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemove(product.id)}
                    className="absolute top-3.5 right-3.5 w-8 h-8 bg-white/90 hover:bg-white backdrop-blur-md rounded-full flex items-center justify-center text-neutral-500 hover:text-red-500 shadow-sm hover:shadow z-20 transition-all duration-300 hover:scale-110"
                    title="Remove from Wishlist"
                  >
                    <X size={14} />
                  </button>

                  {/* Image Area */}
                  <Link
                    href={`/product/${product.id}`}
                    className="relative block aspect-square bg-white overflow-hidden border-b border-neutral-50 flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.productName}
                      className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </Link>

                  {/* Content Area */}
                  <div className="p-5 flex flex-col flex-grow text-left">
                    <span className="text-[9px] font-extrabold tracking-widest text-neutral-400 uppercase mb-1">
                      {isHE ? 'HALL EFFECT' : 'ATTACK SHARK'}
                    </span>

                    <h3 className="text-xs md:text-sm font-bold uppercase text-neutral-900 line-clamp-2 hover:text-[#548cfc] transition-colors mb-3 min-h-[36px] leading-tight">
                      <Link href={`/product/${product.id}`}>{product.productName}</Link>
                    </h3>

                    <div className="mt-auto pt-2">
                      <div className="mb-4">
                        <span className="text-sm md:text-base font-black text-red-500">
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      {/* Add to Cart */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-black hover:bg-neutral-900 text-white text-[10px] font-black uppercase tracking-widest py-3 px-4 rounded-xl text-center transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShoppingBag size={12} />
                        {t('wishlist.add_to_cart')}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
    </main>
  )
}
