"use client"

import * as React from "react"
import { getCategories, Category } from "@/lib/api"
import { motion } from "framer-motion"
import Link from "next/link"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"

export default function CategoriesPage() {
  const { t, langCode } = useTranslation()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories()
        setCategories(data)
      } catch (error) {
        console.error("Failed to load categories", error)
      } finally {
        setLoading(false)
      }
    }
    loadCategories()
  }, [])

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="pt-28 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-black mb-12 text-center text-white uppercase tracking-tighter">
            {langCode === 'EN' ? (
              <>Product <span className="text-[#548cfc]">Categories</span></>
            ) : (
              <>Danh mục <span className="text-[#548cfc]">sản phẩm</span></>
            )}
          </h1>
          
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#548cfc]"></div>
            </div>
          ) : categories.length === 0 ? (
            <p className="text-center text-white/50 py-12 italic">{t('categories.empty')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={category.id} 
                  className="group cursor-pointer"
                >
                  <Link href="/collections/shop-all-new" className="relative block overflow-hidden bg-[#0a0a0a] rounded-[12px] border border-[#1a1a1a] aspect-[16/9] flex flex-col justify-center items-center hover:border-[#548cfc] transition-all duration-300">
                    <h2 className="z-10 text-2xl font-black text-white uppercase tracking-widest group-hover:scale-110 transition-transform duration-300">
                      {t(category.name)}
                    </h2>
                    <div className="mt-4 px-6 text-center text-white/50 text-sm line-clamp-2 max-w-xs z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {category.description || t('categories.default_desc').replace('{name}', t(category.name))}
                    </div>
                  </Link>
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
