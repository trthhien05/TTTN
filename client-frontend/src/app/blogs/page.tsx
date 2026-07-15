"use client"

import * as React from "react"
import Link from "next/link"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getPublishedBlogs, type BlogPost } from "@/lib/api"
import { Search, BookOpen, Loader2, ArrowRight } from "lucide-react"

export default function BlogsListPage() {
  const { t, langCode } = useTranslation()
  const [posts, setPosts] = React.useState<BlogPost[]>([])
  const [loading, setLoading] = React.useState(true)
  const [query, setQuery] = React.useState("")
  const [selectedTag, setSelectedTag] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(0)
  const [totalPages, setTotalPages] = React.useState(0)

  const tags = ["all", "keyboard", "switch", "gaming", "setup", "mouse", "headset"]

  const tagDisplay: Record<string, { VI: string; EN: string }> = {
    all: { VI: "Tất cả", EN: "All" },
    keyboard: { VI: "Bàn phím cơ", EN: "Mechanical Keyboard" },
    switch: { VI: "Switch bàn phím", EN: "Switches" },
    gaming: { VI: "Chuột chơi game", EN: "Gaming Mouse" },
    setup: { VI: "Tấm lót chuột", EN: "Mousepads" },
    mouse: { VI: "Chuột không dây", EN: "Wireless Mouse" },
    headset: { VI: "Tai nghe chơi game", EN: "Gaming Headset" }
  }

  const fetchBlogs = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPublishedBlogs(query, selectedTag, currentPage, 6)
      setPosts(res.content)
      setTotalPages(res.totalPages)
    } catch (error) {
      console.error("Error fetching blogs:", error)
    } finally {
      setLoading(false)
    }
  }, [query, selectedTag, currentPage])

  React.useEffect(() => {
    fetchBlogs()
  }, [currentPage, selectedTag])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(0)
    fetchBlogs()
  }

  const handleTagClick = (tag: string) => {
    setCurrentPage(0)
    if (selectedTag === tag) {
      setSelectedTag("")
    } else {
      setSelectedTag(tag)
    }
  }

  return (
    <div className="min-h-screen bg-white text-neutral-800">
      <Navbar />

      <main className="pt-16 pb-24">
        {/* Breadcrumb section */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-8 pb-3">
          <nav className="flex items-center space-x-1.5 text-xs text-neutral-400 font-medium font-montserrat">
            <Link href="/" className="hover:text-black transition-colors">{langCode === 'EN' ? 'Home' : 'Trang chủ'}</Link>
            <span>•</span>
            <span className="text-neutral-500">{langCode === 'EN' ? 'Blog' : 'Blog'}</span>
          </nav>
        </div>

        {/* Title and Subtitle Left-Aligned */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 text-left mt-4 mb-10">
          <h1 className="text-5xl md:text-6xl font-montserrat font-bold text-neutral-950 tracking-tight mb-4">
            {langCode === 'EN' ? 'Blog' : 'Blog'}
          </h1>
          <p className="text-sm text-neutral-500 max-w-2xl leading-relaxed">
            {langCode === 'EN' 
              ? 'Discover practical buying guides, setup ideas and product tips from our latest posts.' 
              : 'Khám phá các hướng dẫn mua hàng thiết thực, ý tưởng thiết lập và mẹo sử dụng sản phẩm từ các bài viết mới nhất.'}
          </p>
        </div>

        {/* Filter and Search Toolbar */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mb-10 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleTagClick(tag === "all" ? "" : tag)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold font-montserrat transition-all duration-200 ${
                  (tag === "all" && selectedTag === "") || selectedTag === tag
                    ? "bg-black text-white"
                    : "bg-[#f5f5f5] text-neutral-800 hover:bg-[#e8e8e8]"
                }`}
              >
                {tagDisplay[tag]?.[langCode === 'EN' ? 'EN' : 'VI'] || tag}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
            <input
              type="text"
              placeholder={langCode === 'EN' ? "Search articles..." : "Tìm kiếm bài viết..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-full py-2 pl-5 pr-12 text-xs font-montserrat text-neutral-800 placeholder-neutral-400 outline-none focus:border-black transition-all"
            />
            <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black">
              <Search size={14} />
            </button>
          </form>
        </div>

        {/* Featured Post (Only on Page 0 with no active query/tag) */}
        {currentPage === 0 && !query && !selectedTag && posts.length > 0 && (
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mb-16">
            <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-montserrat">
              {langCode === 'EN' ? 'FEATURED' : 'NỔI BẬT'}
            </div>
            <h2 className="text-xl md:text-2xl font-montserrat font-bold text-neutral-900 mb-6">
              {langCode === 'EN' ? 'Start here' : 'Bắt đầu từ đây'}
            </h2>

            {(() => {
              const featuredPost = posts[0];
              // Calculate reading time based on content length
              const wordCount = featuredPost.content?.replace(/<[^>]*>/g, '').split(/\s+/).length || 0;
              const readTime = Math.max(1, Math.ceil(wordCount / 200));

              return (
                <div className="flex flex-col lg:flex-row border border-neutral-200/60 rounded-xl overflow-hidden bg-white hover:shadow-md transition-shadow duration-300">
                  {/* Left Half: Image */}
                  <Link 
                    href={`/blogs/${featuredPost.slug}`} 
                    className="w-full lg:w-[55%] relative aspect-[16/10] lg:aspect-auto lg:h-[400px] overflow-hidden bg-neutral-50"
                  >
                    {featuredPost.coverImage ? (
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <BookOpen size={48} />
                      </div>
                    )}
                    {/* Floating category tag */}
                    {featuredPost.tags && (
                      <div className="absolute top-4 left-4 bg-black/75 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md font-montserrat backdrop-blur-sm">
                        {featuredPost.tags.split(",")[0].trim()}
                      </div>
                    )}
                  </Link>

                  {/* Right Half: Details */}
                  <div className="w-full lg:w-[45%] p-8 md:p-10 flex flex-col justify-between">
                    <div>
                      {/* Title */}
                      <h3 className="text-xl md:text-2xl lg:text-3xl font-montserrat font-bold text-neutral-900 mb-4 hover:text-[#548cfc] transition-colors leading-snug">
                        <Link href={`/blogs/${featuredPost.slug}`}>{featuredPost.title}</Link>
                      </h3>
                      {/* Excerpt */}
                      <p className="text-neutral-500 text-sm leading-relaxed mb-6 font-light line-clamp-4">
                        {featuredPost.summary || (langCode === 'EN' ? "Click to read more details of this featured article." : "Bấm vào để đọc chi tiết bài viết công nghệ nổi bật này.")}
                      </p>
                    </div>

                    {/* Bottom Metadata */}
                    <div className="text-[11px] text-neutral-400 font-bold uppercase tracking-widest font-montserrat pt-4 border-t border-neutral-100 flex flex-wrap gap-x-4 gap-y-2">
                      <span>
                        {langCode === 'EN' ? 'Published' : 'Đã xuất bản'}: {new Date(featuredPost.createdAt).toLocaleDateString(langCode === 'EN' ? "en-US" : "vi-VN", {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                      <span className="hidden sm:inline">•</span>
                      <span>
                        {langCode === 'EN' ? `Read time: ${readTime} min` : `Thời gian đọc: ${readTime} phút`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Blog Grid */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          {loading ? (
            <div className="flex justify-center items-center py-24 text-neutral-900">
              <Loader2 size={36} className="animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 bg-neutral-50 border border-neutral-200/60 rounded-2xl">
              <BookOpen size={48} className="mx-auto text-neutral-300 mb-4" />
              <h3 className="text-lg font-montserrat font-semibold mb-1.5 text-neutral-800">
                {langCode === 'EN' ? 'No articles found' : 'Không tìm thấy bài viết'}
              </h3>
              <p className="text-neutral-400 text-xs">
                {langCode === 'EN' ? 'Try searching for other tags or keywords.' : 'Thử tìm kiếm với từ khóa hoặc thẻ tag khác.'}
              </p>
            </div>
          ) : (() => {
            const showFeatured = currentPage === 0 && !query && !selectedTag;
            const gridPosts = showFeatured ? posts.slice(1) : posts;

            return (
              <>
                {showFeatured && gridPosts.length > 0 && (
                  <h2 className="text-xl md:text-2xl font-montserrat font-bold text-neutral-900 mb-6">
                    {langCode === 'EN' ? 'Latest Articles' : 'Bài viết mới nhất'}
                  </h2>
                )}

                {gridPosts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {gridPosts.map((post) => (
                      <article
                        key={post.id}
                        className="group flex flex-col bg-white border border-neutral-200/60 rounded-xl overflow-hidden hover:border-black hover:shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-300"
                      >
                        {/* Thumbnail */}
                        <Link href={`/blogs/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-neutral-50 border-b border-neutral-100">
                          {post.coverImage ? (
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-300 bg-neutral-50">
                              <BookOpen size={36} />
                            </div>
                          )}
                        </Link>

                        {/* Details */}
                        <div className="flex-1 p-6 flex flex-col">
                          {/* Meta */}
                          <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-3 font-montserrat">
                            <span>
                              {new Date(post.createdAt).toLocaleDateString(langCode === 'EN' ? "en-US" : "vi-VN", {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                            <span>•</span>
                            <span>{post.author}</span>
                          </div>

                          {/* Title */}
                          <h3 className="text-base md:text-lg font-montserrat font-medium mb-3 line-clamp-2 text-neutral-900 group-hover:text-[#548cfc] transition-colors duration-200 leading-snug">
                            <Link href={`/blogs/${post.slug}`}>{post.title}</Link>
                          </h3>

                          {/* Summary */}
                          <p className="text-neutral-500 text-sm mb-6 line-clamp-3 leading-relaxed flex-1 font-light">
                            {post.summary || (langCode === 'EN' ? "Click to read more details of this tech article." : "Bấm vào để đọc chi tiết bài viết công nghệ hấp dẫn này.")}
                          </p>

                          {/* CTA / Action */}
                          <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center justify-end">
                            <Link
                              href={`/blogs/${post.slug}`}
                              className="flex items-center gap-1.5 text-xs font-bold text-[#548cfc] uppercase tracking-widest font-montserrat group-hover:gap-2.5 transition-all"
                            >
                              {langCode === 'EN' ? 'Read More' : 'Đọc Tiếp'} <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : showFeatured ? (
                  <div className="text-center py-20 bg-neutral-50 border border-neutral-200/60 rounded-2xl">
                    <BookOpen size={48} className="mx-auto text-neutral-300 mb-4" />
                    <h3 className="text-lg font-montserrat font-semibold mb-1.5 text-neutral-800">
                      {langCode === 'EN' ? 'No other articles' : 'Không có bài viết khác'}
                    </h3>
                  </div>
                ) : null}
              </>
            );
          })()}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-16 flex justify-center items-center gap-6">
              <button
                disabled={currentPage === 0}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-6 py-2.5 border border-neutral-200 bg-white rounded-full text-xs font-bold font-montserrat uppercase tracking-wider text-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed hover:border-black hover:bg-neutral-50 transition-all"
              >
                {langCode === 'EN' ? 'Prev' : 'Trước'}
              </button>
              <span className="text-xs font-bold font-montserrat text-neutral-400 uppercase tracking-widest">
                {langCode === 'EN' ? 'Page' : 'Trang'} {currentPage + 1} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages - 1}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-6 py-2.5 border border-neutral-200 bg-white rounded-full text-xs font-bold font-montserrat uppercase tracking-wider text-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed hover:border-black hover:bg-neutral-50 transition-all"
              >
                {langCode === 'EN' ? 'Next' : 'Sau'}
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
