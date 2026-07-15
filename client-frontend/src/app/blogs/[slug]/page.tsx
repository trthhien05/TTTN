"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getBlogDetail, getProductById, type BlogPost, type Product } from "@/lib/api"
import { ShoppingBag, Loader2, Sparkles } from "lucide-react"

export default function BlogDetailPage() {
  const { t, langCode } = useTranslation()
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [post, setPost] = React.useState<BlogPost | null>(null)
  const [recommendedProducts, setRecommendedProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!slug) return

    const loadData = async () => {
      setLoading(true)
      try {
        const blogPost = await getBlogDetail(slug)
        if (!blogPost) {
          router.push("/blogs")
          return
        }
        setPost(blogPost)

        // Load recommended products
        if (blogPost.recommendedProductIds) {
          const ids = blogPost.recommendedProductIds.split(",").map(id => id.trim()).filter(Boolean)
          const productPromises = ids.map(id => getProductById(id))
          const fetchedProducts = await Promise.all(productPromises)
          setRecommendedProducts(fetchedProducts.filter(Boolean) as Product[])
        }
      } catch (error) {
        console.error("Error loading blog details:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-neutral-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-neutral-900">
          <Loader2 size={36} className="animate-spin" />
        </div>
        <Footer />
      </div>
    )
  }

  if (!post) return null

  return (
    <div className="min-h-screen bg-white text-neutral-800">
      <Navbar />

      <main className="pt-16 pb-24">
        {/* Breadcrumb section */}
        <div className="bg-white border-b border-neutral-200 py-3.5 mb-8">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <nav className="flex items-center space-x-2 text-xs text-neutral-500 font-medium font-montserrat">
              <Link href="/" className="hover:text-black transition-colors">{langCode === 'EN' ? 'Home' : 'Trang chủ'}</Link>
              <span>•</span>
              <Link href="/blogs" className="hover:text-black transition-colors">{langCode === 'EN' ? 'News' : 'Tin tức'}</Link>
              <span>•</span>
              <span className="text-neutral-800 font-semibold truncate max-w-[200px] md:max-w-xs">{post.title}</span>
            </nav>
          </div>
        </div>

        {/* Centered Header Block */}
        <div className="max-w-3xl mx-auto px-6 text-center mt-8 mb-10">
          <h1 className="text-2xl md:text-4xl font-montserrat font-semibold leading-tight text-neutral-900 mb-6">
            {post.title}
          </h1>

          {/* Meta Info */}
          <div className="flex justify-center items-center gap-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-montserrat">
            <span>
              {new Date(post.createdAt).toLocaleDateString(langCode === 'EN' ? "en-US" : "vi-VN", {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
            <span>•</span>
            <span>{post.author}</span>
            <span>•</span>
            <span>{post.viewCount} {langCode === 'EN' ? 'views' : 'lượt xem'}</span>
          </div>
        </div>

        {/* Summary / Excerpt Block */}
        {post.summary && (
          <div className="max-w-3xl mx-auto px-6 mb-10">
            <blockquote className="border-l-4 border-neutral-300 bg-neutral-50 rounded-r-lg px-6 py-4">
              <p className="text-neutral-600 text-base italic leading-relaxed font-light font-montserrat">
                {post.summary}
              </p>
            </blockquote>
          </div>
        )}

        {/* Central Cover Image */}
        {post.coverImage && (
          <div className="max-w-4xl mx-auto px-6 mb-12">
            <div className="aspect-[21/9] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200/50">
              <img 
                src={post.coverImage} 
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Article Content */}
        <article className="max-w-3xl mx-auto px-6 mb-16">
          <div 
            className="prose prose-neutral max-w-none text-neutral-800 leading-relaxed text-base md:text-lg font-light font-sans"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>

        {/* Product Recommendations */}
        {recommendedProducts.length > 0 && (
          <section className="max-w-4xl mx-auto px-6 mb-16 pt-12 border-t border-neutral-200">
            <div className="flex items-center gap-2 mb-8">
              <Sparkles size={16} className="text-[#548cfc]" />
              <h2 className="text-lg font-montserrat font-semibold uppercase tracking-wider text-neutral-900">
                {langCode === 'EN' ? 'Related Products' : 'Sản phẩm liên quan'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {recommendedProducts.map((product) => (
                <div 
                  key={product.id}
                  className="bg-white border border-neutral-200/60 rounded-xl p-4 hover:border-black hover:shadow-sm transition-all flex flex-col"
                >
                  <Link href={`/product/${product.id}`} className="block aspect-square rounded-lg overflow-hidden bg-neutral-50 border border-neutral-100 mb-4">
                    <img 
                      src={product.imageUrl} 
                      alt={product.productName} 
                      className="w-full h-full object-contain p-2 hover:scale-[1.02] transition-transform duration-300"
                    />
                  </Link>
                  <h3 className="font-montserrat font-medium text-sm mb-2 text-neutral-800 line-clamp-1">
                    {product.productName}
                  </h3>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-[#548cfc] font-bold text-sm font-montserrat">
                      {product.price?.toLocaleString(langCode === 'EN' ? "en-US" : "vi-VN")}
                      {langCode === 'EN' ? ' USD' : 'đ'}
                    </span>
                    <Link 
                      href={`/product/${product.id}`}
                      className="p-2 bg-neutral-50 hover:bg-black hover:text-white rounded-full transition-all border border-neutral-200 text-neutral-600"
                    >
                      <ShoppingBag size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
