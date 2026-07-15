"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Filter, Star, Heart, Eye, ShoppingBag, ChevronDown, Check, RotateCcw } from "lucide-react"
import { getProducts, getCategories, getNewReleases, getProductsByCategoryId, getBrands, Product, Category, Brand } from "@/lib/api"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useWishlistStore } from "@/store/wishlistStore"

export default function CollectionPage() {
  const { t, langCode } = useTranslation()
  const { toggleItem, isInWishlist } = useWishlistStore()
  const params = useParams()
  const slug = params.slug as string
  const [products, setProducts] = React.useState<Product[]>([])
  const [categories, setCategories] = React.useState<Category[]>([])
  const [brands, setBrands] = React.useState<Brand[]>([])
  const [loading, setLoading] = React.useState(true)
  const [activeCategory, setActiveCategory] = React.useState<string>("all")
  const [collectionTitle, setCollectionTitle] = React.useState<string>("collections.all_products")

  const isProductInOrUnderCategory = React.useCallback((prodCategoryId: number, targetCatId: number): boolean => {
    if (prodCategoryId === targetCatId) return true;
    const cat = categories.find(c => c.id === prodCategoryId);
    if (cat && cat.parentId) {
      return isProductInOrUnderCategory(cat.parentId, targetCatId);
    }
    return false;
  }, [categories]);
  
  // Custom Sidebar filters matching Attack Shark
  const [selectedAvailability, setSelectedAvailability] = React.useState<string | null>(null)
  const [priceFilter, setPriceFilter] = React.useState<string | null>(null)
  const [selectedLayout, setSelectedLayout] = React.useState<string | null>(null)
  const [selectedSwitch, setSelectedSwitch] = React.useState<string | null>(null)
  const [selectedBrand, setSelectedBrand] = React.useState<string | null>(null)
  const [selectedConnection, setSelectedConnection] = React.useState<string | null>(null)

  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const getProductWishlisted = (productId: number) => {
    return mounted ? isInWishlist(productId) : false;
  }

  // Collapsible Filters States
  const [isTypeOpen, setIsTypeOpen] = React.useState(true)
  const [isBrandOpen, setIsBrandOpen] = React.useState(true)
  const [isConnOpen, setIsConnOpen] = React.useState(true)
  
  const [sortBy, setSortBy] = React.useState<string>("featured")
  const [isSortOpen, setIsSortOpen] = React.useState(false)
  const [cols, setCols] = React.useState<number>(4) // Default grid columns on desktop

  // Helper to generate slug from category name
  const generateSlug = (name: string) => `shop-all-${name.toLowerCase().replace(/\s+/g, '-')}`

  // Banner configurations mapping to Attack Shark collections style
  const bannerConfig: Record<string, { image: string; subtitle: string; description: string }> = {
    "shop-all-he-keyboard": {
      image: "https://attackshark.com/cdn/shop/collections/X68HE_1.jpg?v=1749261064&width=2048",
      subtitle: "Hall Effect Magnetic Keyboards",
      description: "Experience the next level of speed and durability with Hall Effect magnetic switch keyboards. Adjust actuation points and enable rapid trigger for the ultimate gaming edge."
    },
    "shop-all-keyboard": {
      image: "https://attackshark.com/cdn/shop/collections/K86_da89f5bc-6254-4f28-b593-1811b7dfb8cf.jpg?v=1711956557&width=2048",
      subtitle: "Premium Mechanical Keyboards",
      description: "Discover our full collection of professional gaming and typing mechanical keyboards, engineered for speed, accuracy, and comfort."
    },
    "shop-all-new": {
      image: "https://attackshark.com/cdn/shop/collections/X68HE_1.jpg?v=1749261064&width=2048",
      subtitle: "New Releases",
      description: "Explore the latest innovations and newly released high-performance gaming peripherals from Attack Shark."
    }
  }

  const currentBanner = bannerConfig[slug] || {
    image: "https://attackshark.com/cdn/shop/collections/K86_da89f5bc-6254-4f28-b593-1811b7dfb8cf.jpg?v=1711956557&width=2048",
    subtitle: "Attack Shark Collection",
    description: "Explore our premium gaming gear. Engineered for performance, designed for victory."
  }

  React.useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const [categoriesData, brandsData] = await Promise.all([
          getCategories(),
          getBrands()
        ])
        setCategories(categoriesData)
        setBrands(brandsData)

        if (slug === "shop-all-new") {
          setCollectionTitle("collections.new_release")
          const newProducts = await getNewReleases(20)
          setProducts(newProducts)
          setActiveCategory("all")
        } else {
          // Find corresponding category by slug
          const matchedCategory = categoriesData.find(c => generateSlug(c.name) === slug)
          
          if (matchedCategory) {
            setCollectionTitle(matchedCategory.name)
            setActiveCategory(matchedCategory.id.toString())
            
            // Find all child categories of this parent category
            const childCategories = categoriesData.filter(c => c.parentId === matchedCategory.id)
            const idsToFetch = [matchedCategory.id, ...childCategories.map(c => c.id)]
            
            // Fetch products for all these category IDs in parallel
            const productsPromises = idsToFetch.map(id => getProductsByCategoryId(id, 50))
            const productsArrays = await Promise.all(productsPromises)
            
            // Flatten and filter duplicates
            const allCategoryProducts = productsArrays.flat()
            const uniqueProducts = allCategoryProducts.filter((p, index, self) => 
              self.findIndex(prod => prod.id === p.id) === index
            )
            
            setProducts(uniqueProducts)
          } else {
            // Fallback
            setCollectionTitle("collections.shop_all")
            const allProducts = await getProducts()
            setProducts(allProducts)
            setActiveCategory("all")
          }
        }
      } catch (error) {
        console.error("Failed to load collection data", error)
      } finally {
        setLoading(false)
      }
    }
    
    if (slug) {
      loadData()
    }
  }, [slug])

  // Reset all filters helper
  const handleResetFilters = () => {
    setSelectedAvailability(null)
    setPriceFilter(null)
    setSelectedLayout(null)
    setSelectedSwitch(null)
    setSelectedBrand(null)
    setSelectedConnection(null)
  }

  // Active filters count
  const activeFiltersCount = React.useMemo(() => {
    let count = 0
    if (selectedAvailability) count++
    if (priceFilter) count++
    if (selectedLayout) count++
    if (selectedSwitch) count++
    if (selectedBrand) count++
    if (selectedConnection) count++
    return count
  }, [selectedAvailability, priceFilter, selectedLayout, selectedSwitch, selectedBrand, selectedConnection])

  // Filter and Sort Pipeline (Client-side)
  const filteredProducts = React.useMemo(() => {
    let result = products;

    // 1. Filter by Category
    if (slug !== "shop-all" && slug !== "shop-all-new" && activeCategory !== "all") {
      const matchedCategory = categories.find(c => generateSlug(c.name) === slug)
      if (matchedCategory && activeCategory === matchedCategory.id.toString()) {
        const childIds = categories.filter(c => c.parentId === matchedCategory.id).map(c => c.id.toString())
        const allowedIds = [matchedCategory.id.toString(), ...childIds]
        result = result.filter(p => allowedIds.includes(p.categoryId.toString()))
      } else {
        result = result.filter(p => p.categoryId.toString() === activeCategory)
      }
    }

    // 2. Filter by Price
    if (priceFilter) {
      if (priceFilter === "under-1m") {
        result = result.filter(p => p.price < 1000000)
      } else if (priceFilter === "1m-2m") {
        result = result.filter(p => p.price >= 1000000 && p.price <= 2000000)
      } else if (priceFilter === "over-2m") {
        result = result.filter(p => p.price > 2000000)
      }
    }

    // 3. Filter by Availability
    if (selectedAvailability) {
      if (selectedAvailability === "in-stock") {
        result = result.filter(p => p.stockLevel > 0)
      } else if (selectedAvailability === "out-of-stock") {
        result = result.filter(p => p.stockLevel === 0)
      }
    }

    // 4. Filter by Layout/Size
    if (selectedLayout) {
      if (selectedLayout === "60") {
        result = result.filter(p => p.productName.toLowerCase().includes("60") || p.productName.toLowerCase().includes("61") || p.productName.toLowerCase().includes("68") || p.discription.toLowerCase().includes("60%"))
      } else if (selectedLayout === "75") {
        result = result.filter(p => p.productName.toLowerCase().includes("75") || p.productName.toLowerCase().includes("82") || p.productName.toLowerCase().includes("85") || p.productName.toLowerCase().includes("86") || p.discription.toLowerCase().includes("75%"))
      } else if (selectedLayout === "80") {
        result = result.filter(p => p.productName.toLowerCase().includes("80") || p.productName.toLowerCase().includes("87") || p.discription.toLowerCase().includes("tkl") || p.discription.toLowerCase().includes("80%"))
      } else if (selectedLayout === "100") {
        result = result.filter(p => p.productName.toLowerCase().includes("100") || p.productName.toLowerCase().includes("98") || p.productName.toLowerCase().includes("full") || p.discription.toLowerCase().includes("100%"))
      }
    }

    // 5. Filter by Switch Type
    if (selectedSwitch) {
      if (selectedSwitch === "magnetic") {
        result = result.filter(p => p.productName.toLowerCase().includes("he") || p.productName.toLowerCase().includes("magnetic") || p.productName.toLowerCase().includes("trigger") || p.discription.toLowerCase().includes("magnetic") || p.discription.toLowerCase().includes("hall effect"))
      } else if (selectedSwitch === "linear") {
        result = result.filter(p => p.productName.toLowerCase().includes("linear") || p.discription.toLowerCase().includes("linear") || (!p.productName.toLowerCase().includes("he") && !p.productName.toLowerCase().includes("magnetic")))
      }
    }

    // 6. Filter by Brand
    if (selectedBrand) {
      result = result.filter(p => p.brandId.toString() === selectedBrand)
    }

    // 7. Filter by Connection
    if (selectedConnection) {
      if (selectedConnection === "wireless") {
        result = result.filter(p => p.productName.toLowerCase().includes("wireless") || p.productName.toLowerCase().includes("2.4g") || p.discription.toLowerCase().includes("wireless"))
      } else if (selectedConnection === "bluetooth") {
        result = result.filter(p => p.productName.toLowerCase().includes("bluetooth") || p.discription.toLowerCase().includes("bluetooth"))
      } else if (selectedConnection === "wired") {
        result = result.filter(p => p.productName.toLowerCase().includes("wired") || p.discription.toLowerCase().includes("wired") || (!p.productName.toLowerCase().includes("wireless") && !p.productName.toLowerCase().includes("2.4g")))
      }
    }

    // 8. Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "name-asc": return a.productName.localeCompare(b.productName);
        case "newest": return b.id - a.id;
        default: return 0; // featured
      }
    });

    return result;
  }, [products, slug, activeCategory, priceFilter, selectedAvailability, selectedLayout, selectedSwitch, sortBy]);

  // Sidebar redirection
  const handleCategoryClick = (catId: string | "all") => {
    if (catId === "all") {
      window.location.href = "/collections/shop-all"
    } else {
      const cat = categories.find(c => c.id.toString() === catId)
      if (cat) {
        window.location.href = `/collections/${generateSlug(cat.name)}`
      }
    }
  }

  const getBannerImage = () => {
    const matchedCategory = categories.find(c => generateSlug(c.name) === slug)
    if (matchedCategory && matchedCategory.bannerUrl) {
      return matchedCategory.bannerUrl
    }
    return currentBanner.image
  }

  const getDisplayTitle = () => {
    if (slug === "shop-all-keyboard") {
      return langCode === "EN" ? "Gaming Mechanical Keyboards" : "Bàn Phím Cơ Gaming";
    }
    if (slug === "shop-all-he-keyboard") {
      return langCode === "EN" ? "Magnetic Switch Keyboards" : "Bàn Phím Từ Tính";
    }
    return t(collectionTitle);
  };

  const getBannerTitle = () => {
    const matchedCategory = categories.find(c => generateSlug(c.name) === slug)
    if (matchedCategory && matchedCategory.seoTitle) {
      return matchedCategory.seoTitle
    }
    return getDisplayTitle()
  }

  const getBannerSubtitle = () => {
    const matchedCategory = categories.find(c => generateSlug(c.name) === slug)
    if (matchedCategory && matchedCategory.seoDescription) {
      return matchedCategory.seoDescription
    }
    return ""
  }

  const filteredCategoriesList = React.useMemo(() => {
    return categories.filter(cat => {
      const nameUpper = cat.name.toUpperCase()
      return nameUpper.includes("BÀN PHÍM") || 
             nameUpper.includes("CHUỘT") || 
             nameUpper.includes("TAI NGHE") || 
             nameUpper.includes("PHỤ KIỆN") ||
             nameUpper.includes("KEYBOARD") ||
             nameUpper.includes("MICE") ||
             nameUpper.includes("MOUSE") ||
             nameUpper.includes("HEADSET") ||
             nameUpper.includes("ACCESSORIES");
    })
  }, [categories])

  const getCategoryDisplayName = (catName: string) => {
    const nameUpper = catName.toUpperCase()
    if (nameUpper.includes("BÀN PHÍM TỪ TÍNH") || nameUpper.includes("HE KEYBOARD")) {
      return langCode === "EN" ? "HE Keyboards" : "Bàn phím từ tính"
    }
    if (nameUpper.includes("BÀN PHÍM") || nameUpper.includes("KEYBOARD")) {
      return langCode === "EN" ? "Gaming Keyboards" : "Bàn phím chơi game"
    }
    if (nameUpper.includes("CHUỘT") || nameUpper.includes("MICE") || nameUpper.includes("MOUSE")) {
      return langCode === "EN" ? "Gaming Mice" : "Chuột chơi game"
    }
    if (nameUpper.includes("TAI NGHE") || nameUpper.includes("HEADSET")) {
      return langCode === "EN" ? "Gaming Headsets" : "Tai nghe chơi game"
    }
    if (nameUpper.includes("PHỤ KIỆN") || nameUpper.includes("ACCESSORIES")) {
      return langCode === "EN" ? "Accessories" : "Phụ kiện"
    }
    return t(catName)
  }

  return (
    <div className="min-h-screen bg-[#f7f7f7]">
      <Navbar />
      
      <main className="pt-16 pb-24">
        {/* Attack Shark Styled Hero Banner */}
        <div className="relative h-[300px] md:h-[450px] lg:h-[500px] w-full overflow-hidden bg-neutral-900 flex items-center justify-center">
          <div className="absolute inset-0 z-0">
            <img 
              src={getBannerImage()} 
              alt={getBannerTitle()}
              className="w-full h-full object-cover object-center brightness-[1.05] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-black/25 z-10" />
          </div>
          <div className="relative z-20 max-w-[1400px] mx-auto px-6 lg:px-12 w-full flex flex-col justify-center items-center text-center text-white">
            {getBannerSubtitle() && (
              <p className="text-white/90 font-medium tracking-widest text-xs md:text-sm mb-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                {getBannerSubtitle()}
              </p>
            )}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-montserrat font-medium text-white tracking-wide max-w-4xl leading-[1.15] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 drop-shadow-md">
              {getBannerTitle()}
            </h1>
          </div>
        </div>

        {/* Breadcrumb section below banner */}
        <div className="bg-white border-b border-neutral-200 py-3.5 mb-8">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <nav className="flex items-center space-x-2 text-xs text-neutral-500 font-medium font-montserrat">
              <Link href="/" className="hover:text-black transition-colors">{langCode === 'EN' ? 'Home' : 'Trang chủ'}</Link>
              <span>•</span>
              <Link href="/collections/shop-all" className="hover:text-black transition-colors">{langCode === 'EN' ? 'Collections' : 'Bộ sưu tập'}</Link>
              <span>•</span>
              <span className="text-neutral-800 font-semibold">{getBannerTitle()}</span>
            </nav>
          </div>
        </div>


        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">

          <div className="flex flex-col lg:flex-row gap-10">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 shrink-0 bg-white border border-neutral-100 rounded-2xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] h-fit sticky top-24">
              <div className="space-y-6">
                {/* Main Header */}
                <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2 font-black text-neutral-800 text-xs uppercase">
                    <Filter size={14} />
                    <span>{langCode === 'EN' ? 'Filters' : 'Bộ lọc'}</span>
                  </div>
                  {activeFiltersCount > 0 && (
                    <button 
                      onClick={handleResetFilters}
                      className="text-[10px] font-bold text-neutral-400 hover:text-black transition-colors flex items-center gap-1 uppercase"
                    >
                      <RotateCcw size={10} />
                      {langCode === 'EN' ? 'Reset' : 'Xóa lọc'}
                    </button>
                  )}
                </div>

                {/* Stock Switch */}
                <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                  <span className="text-[12px] font-bold text-neutral-700">{langCode === 'EN' ? 'In stock only' : 'Chỉ còn hàng'}</span>
                  <button
                    onClick={() => setSelectedAvailability(selectedAvailability === "in-stock" ? null : "in-stock")}
                    className={cn(
                      "w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative",
                      selectedAvailability === "in-stock" ? "bg-neutral-800" : "bg-neutral-200"
                    )}
                  >
                    <div
                      className={cn(
                        "w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 absolute top-0.5 left-0.5",
                        selectedAvailability === "in-stock" ? "translate-x-4" : "translate-x-0"
                      )}
                    />
                  </button>
                </div>

                {/* Product Type (Categories) Filter */}
                <div className="border-b border-neutral-100 pb-5">
                  <button
                    onClick={() => setIsTypeOpen(!isTypeOpen)}
                    className="flex items-center justify-between w-full font-bold text-xs text-neutral-800 uppercase"
                  >
                    <span>{langCode === 'EN' ? 'Product Type' : 'Loại sản phẩm'}</span>
                    <div className={cn(
                      "w-5 h-5 rounded-full bg-black text-white flex items-center justify-center transition-transform duration-200",
                      isTypeOpen ? "rotate-0" : "rotate-180"
                    )}>
                      <ChevronDown size={10} />
                    </div>
                  </button>
                  {isTypeOpen && (
                    <ul className="mt-4 space-y-3">
                      {filteredCategoriesList.map((cat) => {
                        const productCount = products.filter(p => isProductInOrUnderCategory(p.categoryId, cat.id)).length;
                        const isSelected = activeCategory === cat.id.toString();
                        return (
                          <li key={cat.id}>
                            <label 
                              className="flex items-center gap-3 cursor-pointer group" 
                              onClick={() => handleCategoryClick(isSelected ? "all" : cat.id.toString())}
                            >
                              <div className={cn(
                                "w-4 h-4 border rounded flex items-center justify-center transition-all duration-200", 
                                isSelected ? "bg-black border-black text-white" : "border-neutral-300 group-hover:border-black"
                              )}>
                                {isSelected && <Check size={10} strokeWidth={4} />}
                              </div>
                              <span className={cn(
                                "text-[12px] font-medium tracking-wider transition-colors", 
                                isSelected ? "text-neutral-900 font-bold" : "text-neutral-500 group-hover:text-black"
                              )}>
                                {getCategoryDisplayName(cat.name)} ({productCount})
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Brand Filter */}
                <div className="border-b border-neutral-100 pb-5">
                  <button
                    onClick={() => setIsBrandOpen(!isBrandOpen)}
                    className="flex items-center justify-between w-full font-bold text-xs text-neutral-800 uppercase"
                  >
                    <span>{langCode === 'EN' ? 'Brand' : 'Thương hiệu'}</span>
                    <div className={cn(
                      "w-5 h-5 rounded-full bg-black text-white flex items-center justify-center transition-transform duration-200",
                      isBrandOpen ? "rotate-0" : "rotate-180"
                    )}>
                      <ChevronDown size={10} />
                    </div>
                  </button>
                  {isBrandOpen && (
                    <ul className="mt-4 space-y-3">
                      {brands.map((b) => {
                        const productCount = products.filter(p => p.brandId === b.id).length;
                        const isSelected = selectedBrand === b.id.toString();
                        return (
                          <li key={b.id}>
                            <label 
                              className="flex items-center gap-3 cursor-pointer group" 
                              onClick={() => setSelectedBrand(isSelected ? null : b.id.toString())}
                            >
                              <div className={cn(
                                "w-4 h-4 border rounded flex items-center justify-center transition-all duration-200", 
                                isSelected ? "bg-black border-black text-white" : "border-neutral-300 group-hover:border-black"
                              )}>
                                {isSelected && <Check size={10} strokeWidth={4} />}
                              </div>
                              <span className={cn(
                                "text-[12px] font-medium tracking-wider transition-colors", 
                                isSelected ? "text-neutral-900 font-bold" : "text-neutral-500 group-hover:text-black"
                              )}>
                                {b.name} ({productCount})
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Price Filter */}
                <div>
                  <h3 className="text-neutral-900 font-bold uppercase tracking-widest text-[12px] mb-4">
                    {t('collections.price_range')}
                  </h3>
                  <ul className="space-y-3">
                    {[
                      { id: "under-1m", label: langCode === 'EN' ? "Under 1,000,000₫" : "Dưới 1.000.000₫" },
                      { id: "1m-2m", label: langCode === 'EN' ? "1,000,000₫ - 2,000,000₫" : "1.000.000₫ - 2.000.000₫" },
                      { id: "over-2m", label: langCode === 'EN' ? "Over 2,000,000₫" : "Trên 2.000.000₫" }
                    ].map(filter => (
                      <li key={filter.id}>
                        <label className="flex items-center gap-3 cursor-pointer group" onClick={() => setPriceFilter(priceFilter === filter.id ? null : filter.id)}>
                          <div className={cn(
                            "w-4 h-4 border rounded flex items-center justify-center transition-all duration-200", 
                            priceFilter === filter.id ? "bg-black border-black text-white" : "border-neutral-300 group-hover:border-black"
                          )}>
                            {priceFilter === filter.id && <Check size={10} strokeWidth={4} />}
                          </div>
                          <span className={cn(
                            "text-[12px] font-medium tracking-wider transition-colors", 
                            priceFilter === filter.id ? "text-neutral-900 font-bold" : "text-neutral-500 group-hover:text-black"
                          )}>
                            {filter.label}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>

            {/* Product Grid */}
            <main className="flex-grow">
              {loading ? (
                <div className={cn(
                  "grid gap-6",
                  cols === 2 ? "grid-cols-2" :
                  cols === 3 ? "grid-cols-2 md:grid-cols-3" :
                  "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                )}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white border border-neutral-100 rounded-2xl h-[420px] animate-pulse p-4 flex flex-col gap-4">
                      <div className="bg-neutral-100 aspect-square rounded-xl w-full" />
                      <div className="h-4 bg-neutral-100 rounded w-1/3" />
                      <div className="h-5 bg-neutral-100 rounded w-full" />
                      <div className="h-4 bg-neutral-100 rounded w-2/3 mt-auto" />
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white border border-neutral-100 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                  <Filter size={48} className="text-neutral-300 mb-4" />
                  <p className="text-neutral-500 font-bold uppercase tracking-widest text-xs mb-2">
                    {t('collections.no_products')}
                  </p>
                  <button 
                    onClick={handleResetFilters}
                    className="text-[11px] font-black uppercase tracking-widest text-[#548cfc] hover:underline"
                  >
                    {langCode === 'EN' ? 'Clear All Filters' : 'Đặt lại bộ lọc'}
                  </button>
                </div>
              ) : (
                <div className={cn(
                  "grid gap-4 md:gap-6 lg:gap-8",
                  cols === 2 ? "grid-cols-2" :
                  cols === 3 ? "grid-cols-2 md:grid-cols-3" :
                  "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                )}>
                  {filteredProducts.map((product, idx) => {
                    // Check if it's on sale and calculate mock original price to mimic Shopify sales style
                    const hasPromo = product.price < 2500000;
                    const originalPrice = hasPromo ? Math.round(product.price * 1.25) : product.price;
                    const discountPercent = hasPromo ? 20 : 0;
                    const isHE = product.productName.toLowerCase().includes("he") || product.productName.toLowerCase().includes("magnetic");

                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        key={product.id} 
                        className="group flex flex-col bg-white border border-neutral-100 rounded-xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 hover:border-neutral-200 transition-all duration-300"
                      >
                        {/* Image Area */}
                        <div className="relative aspect-square bg-[#f9f9f9] flex items-center justify-center p-6 overflow-hidden rounded-t-xl select-none">
                          <Link href={`/product/${product.id}`} className="block w-full h-full relative">
                            {product.imageUrl ? (
                              <>
                                <img 
                                  src={product.imageUrl} 
                                  alt={product.productName} 
                                  className={cn(
                                    "w-full h-full object-contain mix-blend-multiply transition-all duration-700 ease-out",
                                    product.hoverImageUrl ? "group-hover:scale-105 group-hover:opacity-0" : "group-hover:scale-105"
                                  )}
                                />
                                {product.hoverImageUrl && (
                                  <img 
                                    src={product.hoverImageUrl} 
                                    alt={`${product.productName} alternate view`} 
                                    className="w-full h-full object-contain mix-blend-multiply absolute inset-0 m-auto transition-all duration-700 ease-out opacity-0 group-hover:opacity-100 group-hover:scale-105" 
                                  />
                                )}
                              </>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-neutral-100 rounded-lg">
                                <span className="text-neutral-400 text-[10px] font-black uppercase tracking-widest">No Image</span>
                              </div>
                            )}
                          </Link>
                          
                          {/* Quick wishlist button */}
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              toggleItem(product);
                            }}
                            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm z-10 transition-all duration-300 hover:scale-110" 
                            title={getProductWishlisted(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                          >
                            <Heart size={14} className={getProductWishlisted(product.id) ? "fill-red-500 text-red-500" : "text-neutral-600 hover:text-red-500"} />
                          </button>
                          
                          {/* Quick Buy Slider from Bottom */}
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              alert(t('collections.added_to_cart_alert'));
                            }}
                            className="absolute bottom-0 left-0 right-0 w-full bg-black hover:bg-neutral-800 text-white text-[10px] font-black uppercase tracking-widest py-3 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10 cursor-pointer"
                          >
                            {langCode === 'EN' ? 'Quick Add' : 'Thêm nhanh'}
                          </button>

                          {/* Promotional Badge */}
                          {hasPromo && (
                            <div className="absolute top-3 left-3 z-10">
                              <span className="bg-[#e63946] text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-[4px] shadow-sm">
                                SAVE {discountPercent}%
                              </span>
                            </div>
                          )}

                          {!hasPromo && isHE && (
                            <div className="absolute top-3 left-3 z-10">
                              <span className="bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-[4px] shadow-sm">
                                MAGNETIC HE
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {/* Details Area */}
                        <div className="p-4 flex flex-col flex-grow text-left">
                          <span className="text-[9px] font-extrabold tracking-widest text-neutral-400 uppercase mb-1">
                            {isHE ? "HALL EFFECT" : "ATTACK SHARK"}
                          </span>
                          
                          <h3 className="text-xs md:text-sm font-bold uppercase text-neutral-900 line-clamp-2 hover:text-[#548cfc] transition-colors mb-2 min-h-[36px] leading-tight">
                            <Link href={`/product/${product.id}`}>{product.productName}</Link>
                          </h3>
                          
                          {/* Ratings */}
                          <div className="flex items-center gap-0.5 mb-2.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={11} className="fill-[#ffb74a] text-[#ffb74a]" />
                            ))}
                            <span className="text-[9px] font-bold text-neutral-400 ml-1.5">(15)</span>
                          </div>

                          {/* Prices */}
                          <div className="flex items-baseline mt-auto">
                            <span className={cn(
                              "text-sm md:text-base font-extrabold",
                              hasPromo ? "text-[#e63946]" : "text-neutral-900"
                            )}>
                              {new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(product.price)}
                            </span>
                            {hasPromo && (
                              <span className="text-xs font-medium text-neutral-400 line-through ml-2.5">
                                {new Intl.NumberFormat(langCode === 'EN' ? 'en-US' : 'vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(originalPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </main>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
