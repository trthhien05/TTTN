"use client"

import * as React from "react"
import { getBrands, Brand } from "@/lib/api"
import { motion } from "framer-motion"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"

export default function BrandsPage() {
  const { t, langCode } = useTranslation()
  const [brands, setBrands] = React.useState<Brand[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadBrands() {
      try {
        const data = await getBrands()
        setBrands(data)
      } catch (error) {
        console.error("Failed to load brands", error)
      } finally {
        setLoading(false)
      }
    }
    loadBrands()
  }, [])

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="pt-28 pb-20 px-2">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-black mb-12 text-center text-white uppercase tracking-tighter">
            {langCode === 'EN' ? (
              <span className="text-[#548cfc]">Brands</span>
            ) : (
              <>Thương <span className="text-[#548cfc]">Hiệu</span></>
            )}
          </h1>
          
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#548cfc]"></div>
            </div>
          ) : brands.length === 0 ? (
            <p className="text-center text-white/50 py-12 italic">{t('brands.empty')}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {brands.map((brand, idx) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  key={brand.id} 
                  className="group border border-[#1a1a1a] bg-[#0a0a0a] rounded-[12px] hover:border-[#548cfc] transition-all duration-300 p-6 flex flex-col items-center justify-center cursor-pointer"
                >
                  <div className="w-16 h-16 bg-[#111] text-[#548cfc] rounded-full flex items-center justify-center text-2xl font-black mb-4 group-hover:bg-[#548cfc] group-hover:text-black transition-colors border border-[#1a1a1a] group-hover:border-transparent">
                    {brand.name.charAt(0)}
                  </div>
                  <h2 className="text-lg font-bold text-white text-center group-hover:text-[#548cfc] transition-colors">{brand.name}</h2>
                  <p className="text-xs text-white/50 mt-2 text-center line-clamp-1">{brand.description || t('brands.default_desc')}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
