"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import Link from "next/link"
import { searchProductsByName, type Product } from "@/lib/api"
import { getImageUrl } from "@/lib/utils"
import { useDebounce } from "@/hooks/useDebounce"
import { useTranslation } from "@/lib/i18n/useTranslation"

interface SearchDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function SearchDrawer({ isOpen, onClose }: SearchDrawerProps) {
  const { t } = useTranslation()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [results, setResults] = React.useState<Product[]>([])
  const [isLoading, setIsLoading] = React.useState(false)

  const debouncedSearch = useDebounce(searchQuery, 300)

  React.useEffect(() => {
    if (!isOpen) {
      setSearchQuery("")
      setResults([])
    }
  }, [isOpen])

  React.useEffect(() => {
    const fetchResults = async () => {
      if (debouncedSearch.trim().length === 0) {
        setResults([])
        return
      }
      setIsLoading(true)
      try {
        const products = await searchProductsByName(debouncedSearch.trim())
        setResults(products)
      } catch (error) {
        console.error("Search failed:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()
  }, [debouncedSearch])

  const formatPrice = (n: number) =>
    new Intl.NumberFormat("vi-VN").format(n)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-[100]"
          />

          {/* Drawer Panel */}
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
            className="fixed top-0 right-0 h-full w-full max-w-[540px] bg-white z-[101] flex flex-col shadow-2xl overflow-hidden font-sans"
          >
            {/* Header / Search Input Area */}
            <div className="flex flex-col pt-10 px-8 bg-white">
              <div className="flex items-center justify-between w-full border-b-2 border-gray-900 pb-2">
                <input
                  type="text"
                  placeholder={t("search.placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 text-[28px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent min-w-0"
                  autoFocus
                />
                <div className="flex items-center gap-4 ml-4 shrink-0">
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-[13px] text-gray-500 hover:text-black transition-colors"
                    >
                      {t("search.clear")}
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="text-gray-800 hover:scale-110 transition-transform"
                  >
                    <X size={20} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            {searchQuery.trim().length > 0 && (
              <div className="flex items-center gap-6 px-8 mt-6 border-b border-gray-100 overflow-x-auto no-scrollbar shrink-0">
                <button className="text-[14px] font-medium text-gray-900 pb-2 border-b-2 border-gray-900 whitespace-nowrap">{t("search.products")}</button>
                <button className="text-[14px] font-medium text-gray-400 pb-2 whitespace-nowrap hover:text-gray-600 transition-colors">{t("search.suggestions")}</button>
                <button className="text-[14px] font-medium text-gray-400 pb-2 whitespace-nowrap hover:text-gray-600 transition-colors">{t("search.blogs")}</button>
                <button className="text-[14px] font-medium text-gray-400 pb-2 whitespace-nowrap hover:text-gray-600 transition-colors">{t("search.collections")}</button>
                <button className="text-[14px] font-medium text-gray-400 pb-2 whitespace-nowrap hover:text-gray-600 transition-colors">{t("search.pages")}</button>
              </div>
            )}

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-8 py-6 space-y-6">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
                </div>
              ) : results.length > 0 ? (
                results.map((product) => (
                  <Link
                    href={`/product/${product.id}`}
                    key={product.id}
                    onClick={onClose}
                    className="flex gap-4 group cursor-pointer"
                  >
                    <div className="w-[80px] h-[80px] shrink-0 bg-white border border-gray-100 p-1 flex items-center justify-center transition-colors group-hover:border-gray-300">
                      <img
                        src={getImageUrl(product.imageUrl)}
                        alt={product.productName}
                        className="max-w-full max-h-full object-contain transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h4 className="text-[13px] text-gray-900 font-medium leading-[1.4] transition-colors group-hover:text-blue-600 line-clamp-2">
                        {product.productName}
                      </h4>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[13px] font-medium text-red-500">
                          {product.price < product.costPrice && t("search.from")}{formatPrice(product.price)}đ
                        </span>
                        {product.costPrice > product.price && (
                          <span className="text-[12px] text-gray-400 line-through">
                            {formatPrice(product.costPrice)}đ
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))
              ) : searchQuery.trim().length > 0 ? (
                <div className="text-[13px] text-gray-500 py-8">
                  {t("search.no_results")}
                </div>
              ) : null}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

