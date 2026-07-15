'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'

import { Product, getNewReleases } from '@/lib/api'
import { useTranslation } from '@/lib/i18n/useTranslation'

export const FreshFinds = () => {
  const { t } = useTranslation()
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchFreshFinds = async () => {
      try {
        const data = await getNewReleases(3)
        setProducts(data)
      } catch (err) {
        console.error("Failed to fetch fresh finds", err)
      } finally {
        setLoading(false)
      }
    }
    fetchFreshFinds()
  }, [])

  if (loading) return null
  if (products.length === 0) return null

  return (
    <section className="py-20 bg-[#f8f9fa]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-[26px] md:text-[30px] font-medium text-black tracking-tight">
            {t("home.fresh_finds")}
          </h2>
          <Link
            href="/collections/shop-all-new"
            className="group flex items-center gap-2 text-[12px] text-gray-500 hover:text-black transition-colors uppercase font-bold tracking-widest"
          >
            {t("home.view_all")}
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-all">
              <ArrowRight size={12} />
            </div>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {products.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -6 }}
              className="relative aspect-[4/5] rounded-[4px] overflow-hidden group cursor-pointer bg-gray-900 shadow-sm hover:shadow-xl transition-shadow"
            >
              <Link href={`/product/${product.id}`} className="block w-full h-full">
                {/* Background Image */}
                <img
                  src={product.imageUrl || '/placeholder-product.png'}
                  alt={product.productName}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                />

                {/* Overlay Gradient (Tối ở trên và dưới để làm nổi bật text & nút) */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/50" />

                {/* Logo Góc Trên Bên Trái */}
                <div className="absolute top-0 left-0 z-20">
                  <img
                    src="/logo-corner.png"
                    alt="Logo"
                    className="w-8 h-8 md:w-9 md:h-9 object-cover"
                  />
                </div>

                {/* Content */}
                <div className="absolute inset-0 p-8 pt-16 flex flex-col z-10">

                  {/* Text Ở Trên (Căn lề trái) */}
                  <div>
                    <h3 className="text-[24px] md:text-[28px] font-black text-white leading-snug uppercase tracking-tight drop-shadow-lg mb-2">
                      {product.productName}
                    </h3>
                    <p className="text-[12px] font-bold text-white/90 uppercase tracking-widest drop-shadow-md">
                      {/* Hiển thị giá hoặc thông số kỹ thuật */}
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                    </p>
                  </div>

                  {/* Nút Căn Dưới Trái */}
                  <div className="mt-auto flex justify-start">
                    <button className="bg-[#548cfc] text-white px-6 py-2.5 rounded-[4px] text-[13px] font-bold tracking-wide hover:bg-blue-600 transition-colors shadow-md uppercase">
                      {t("home.shop_now")}
                    </button>
                  </div>

                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}