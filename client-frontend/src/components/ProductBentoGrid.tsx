"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { ShoppingCart, ArrowUpRight, MessageSquarePlus, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { 
  getProducts, 
  getCategories, 
  getRecommendations, 
  getMe,
  type Product as BackendProduct, 
  type Category 
} from "@/lib/api"
import ReviewModal from "./ReviewModal"

interface ProductUI {
  id: string
  name: string
  price: number
  category: string
  image: string
  size: "large" | "medium" | "small"
  rating?: number
  rawId: number
}

export function ProductBentoGrid() {
  const router = useRouter()
  const [products, setProducts] = React.useState<ProductUI[]>([])
  const [loading, setLoading] = React.useState(true)
  const [user, setUser] = React.useState<any>(null)
  const [reviewModalOpen, setReviewModalOpen] = React.useState(false)
  const [selectedProduct, setSelectedProduct] = React.useState<{id: number, productName: string} | null>(null)

  const loadData = React.useCallback(async () => {
    try {
      const [backendProducts, categories, currentUser] = await Promise.all([
        getProducts(),
        getCategories(),
        getMe()
      ])

      setUser(currentUser)
      const categoryMap = new Map(categories.map(c => [c.id, c.name]))

      // Only process the first 4 products for the grid to avoid heavy API calls
      const gridProducts = backendProducts.slice(0, 4);

      const mappedProducts: ProductUI[] = await Promise.all(
        gridProducts.map(async (p, index) => {
          let size: "large" | "medium" | "small" = "small"
          if (index === 0) size = "large"
          else if (index === 1) size = "medium"
          else if (index >= 2) size = "small"

          // Only fetch recommendations for displayed products
          const recs = await getRecommendations(p.productName);
          const avgRating = recs.length > 0 
              ? recs.reduce((acc, curr) => acc + curr.rating, 0) / recs.length 
              : 0;

          return {
            id: p.id.toString(),
            rawId: p.id,
            name: p.productName,
            price: p.price,
            category: categoryMap.get(p.categoryId) || "Uncategorized",
            image: p.imageUrl || "https://images.unsplash.com/photo-1595246140625-573b715d11dc?q=80&w=1000&auto=format&fit=crop",
            size,
            rating: avgRating
          }
        })
      )

      setProducts(mappedProducts)
    } catch (error) {
      console.error("Failed to load products", error)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  const handleOpenReview = (product: ProductUI, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert("Vui lòng đăng nhập để đánh giá!");
      return;
    }
    setSelectedProduct({ id: product.rawId, productName: product.name });
    setReviewModalOpen(true);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    alert("Đã thêm vào giỏ hàng!");
  };

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 space-y-4 md:space-y-0">
        <div>
          <h2 className="text-sm font-bold text-[#548cfc] uppercase tracking-widest mb-4">Sản Phẩm Nổi Bật</h2>
          <p className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase">
            GEAR ƯU TÚ <br /> ĐÍCH THỰC<span className="text-[#548cfc]">.</span>
          </p>
        </div>
        <button 
          onClick={() => router.push('/shop')}
          className="flex items-center space-x-2 text-foreground/50 hover:text-[#548cfc] transition-colors group"
        >
          <span className="text-sm font-semibold uppercase tracking-widest">Xem Tất Cả</span>
          <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 h-full md:h-[800px]">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div 
              key={idx} 
              className={cn(
                "rounded-[12px] bg-secondary border border-border animate-pulse",
                idx === 0 && "md:col-span-2 md:row-span-2",
                idx === 1 && "md:col-span-2 md:row-span-1",
                idx === 2 && "md:col-span-1 md:row-span-1",
                idx === 3 && "md:col-span-1 md:row-span-1"
              )}
            />
          ))
        ) : products.length === 0 ? (
          <div className="md:col-span-4 flex flex-col items-center justify-center py-24 bg-card rounded-[12px] border border-border">
            <p className="text-foreground/50 font-medium">Hiện chưa có sản phẩm nào.</p>
          </div>
        ) : (
          products.slice(0, 4).map((product, idx) => (
            <motion.div
              key={product.id}
              onClick={() => router.push(`/shop/product/${product.rawId}`)}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={cn(
                "group relative rounded-[12px] overflow-hidden cursor-pointer bg-card border border-border transition-all duration-300 hover:border-[#548cfc] shadow-sm hover:shadow-md",
                product.size === "large" && "md:col-span-2 md:row-span-2",
                product.size === "medium" && "md:col-span-2 md:row-span-1",
                product.size === "small" && "md:col-span-1 md:row-span-1"
              )}
            >
              <div className="absolute inset-0 w-full h-full p-8 md:p-12 overflow-hidden flex items-center justify-center">
                  <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                  />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent pointer-events-none" />

              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                <div className="flex justify-between items-end">
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="inline-block px-3 py-1 bg-[#e6f4ff] text-[#548cfc] rounded-full text-[10px] font-bold uppercase tracking-widest mb-3">
                      {product.category}
                    </div>
                    <h3 className="text-foreground text-xl md:text-2xl font-black tracking-tight mb-2 truncate">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-4">
                      <p className="text-foreground/80 font-bold">$ {product.price}</p>
                      {product.rating! > 0 && (
                          <div className="flex items-center gap-1 bg-secondary px-2 py-0.5 rounded border border-border">
                              <Star size={10} className="fill-[#548cfc] text-[#548cfc]" />
                              <span className="text-[10px] font-bold text-foreground">{product.rating?.toFixed(1)}</span>
                          </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button 
                      onClick={(e) => handleOpenReview(product, e)}
                      className="w-10 h-10 rounded-[12px] bg-secondary text-foreground flex items-center justify-center border border-border hover:border-foreground/50 transition-colors"
                      title="Đánh giá"
                    >
                      <MessageSquarePlus size={18} />
                    </button>
                    <button 
                      onClick={handleAddToCart}
                      className="w-10 h-10 rounded-[12px] bg-[#548cfc] text-white flex items-center justify-center hover:bg-black active:scale-95 transition-all shadow-lg shadow-[#548cfc]/20"
                      title="Thêm vào giỏ"
                    >
                      <ShoppingCart size={18} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {selectedProduct && user && (
        <ReviewModal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          product={selectedProduct}
          userId={user.id}
          onSuccess={loadData}
        />
      )}
    </section>
  )
}
