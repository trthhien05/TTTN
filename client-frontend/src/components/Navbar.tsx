"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion"
import { ShoppingBag, Search, User, Menu, X, LogOut, Settings, ChevronDown, Plus, Heart } from "lucide-react"
import { useAuthStore } from "@/store/authStore"
import { AuthModal } from "./AuthModal"
import { UserDrawer } from "./UserDrawer"
import { CartDrawer } from "./CartDrawer"
import { SearchDrawer } from "./SearchDrawer"
import { useCartStore } from "@/store/cartStore"
import { getMe, logout as apiLogout, getNewReleases, getCategories, getProductsByCategoryId, type Product, type Category } from "@/lib/api"
import { PromoBanner } from "./PromoBanner"
import { TopInfoBar } from "./TopInfoBar"
import { useSystemStore } from "@/store/systemStore"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useWishlistStore } from "@/store/wishlistStore"

interface NavItem {
  name: string;
  href: string;
  megaMenu?: {
    layout: "grid" | "split";
  };
  id?: number;
}

const staticBefore: NavItem[] = [
  { name: "nav.home", href: "/" },
  { name: "nav.new_releases", href: "/collections/shop-all-new", megaMenu: { layout: "grid" } },
]

const staticAfter: NavItem[] = [
  { name: "nav.blogs", href: "/blogs/news" },
]

export function Navbar() {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = React.useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false)
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const [activeMegaMenu, setActiveMegaMenu] = React.useState<string | null>(null)
  const [activeSeries, setActiveSeries] = React.useState<string | null>(null)
  const [newReleases, setNewReleases] = React.useState<Product[]>([])
  const [dbCategories, setDbCategories] = React.useState<Category[]>([])
  const [categoryProducts, setCategoryProducts] = React.useState<Record<number, Product[]>>({})
  const [loadingProducts, setLoadingProducts] = React.useState(false)

  const { itemCount, openDrawer: openCartDrawer, fetchCart } = useCartStore()
  const { user, isAuthenticated, setUser, logout, openDrawer: openUserDrawer } = useAuthStore()
  const { fetchSettings } = useSystemStore()
  const wishlistItems = useWishlistStore(state => state.wishlistItems)
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => {
    setMounted(true)
  }, [])
  const wishlistCount = mounted ? wishlistItems.length : 0
  const { scrollY } = useScroll()

  const [visible, setVisible] = React.useState(false)
  const [lastScrollY, setLastScrollY] = React.useState(0)
  const [isScrolled, setIsScrolled] = React.useState(false)

  const handleFetchCategoryProducts = async (categoryId: number) => {
    if (categoryProducts[categoryId]) return;
    setLoadingProducts(true)
    try {
      const products = await getProductsByCategoryId(categoryId, 10)
      setCategoryProducts(prev => ({ ...prev, [categoryId]: products }))
    } catch (error) {
      console.error("Error fetching category products:", error)
    } finally {
      setLoadingProducts(false)
    }
  }

  const navItems = React.useMemo<NavItem[]>(() => {
    const dynamicItems: NavItem[] = dbCategories
      .filter(c => !c.parentId && c.status === 'ACTIVE')
      .sort((a, b) => a.sortIndex - b.sortIndex)
      .map(c => ({
        id: c.id,
        name: c.name,
        href: `/collections/shop-all-${c.name.toLowerCase().replace(/\s+/g, '-')}`,
        megaMenu: { layout: "split" }
      }))
    return [...staticBefore, ...dynamicItems, ...staticAfter]
  }, [dbCategories])

  React.useEffect(() => {
    fetchCart()
    fetchSettings()
    getNewReleases(8).then(setNewReleases)
    getCategories().then(setDbCategories)
    const checkAuth = async () => {
      const userData = await getMe()
      if (userData) setUser(userData)
    }
    checkAuth()
  }, [])

  React.useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setIsScrolled(currentScrollY > 100)
      if (currentScrollY > lastScrollY) {
        setVisible(false)
      } else {
        setVisible(true)
      }
      setLastScrollY(currentScrollY)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  // Auto-fetch the first category of split layout when mega menu opens
  React.useEffect(() => {
    if (activeMegaMenu) {
      const activeItem = navItems.find((i: any) => i.name === activeMegaMenu);
      if (activeItem?.megaMenu?.layout === 'split' && !activeSeries) {
        const parentName = activeMegaMenu.includes('nav.')
          ? activeMegaMenu.split('.').pop()?.toLowerCase()
          : activeMegaMenu.toLowerCase();
        
        const parentCat = dbCategories.find(c => c.name.toLowerCase() === parentName && !c.parentId);
        if (parentCat) {
          const subCategories = dbCategories
            .filter(c => c.parentId === parentCat.id)
            .sort((a, b) => a.sortIndex - b.sortIndex);
          if (subCategories.length > 0) {
            const firstId = subCategories[0].id;
            handleFetchCategoryProducts(firstId);
          }
        }
      }
    }
  }, [activeMegaMenu, activeSeries, dbCategories, navItems]);

  const handleLogout = async () => {
    await apiLogout()
    logout()
    await useCartStore.getState().fetchCart()
  }

  const pathname = usePathname()
  const isHomepage = pathname === "/"
  const isHeaderSolid = !isHomepage || isScrolled || activeMegaMenu !== null;
  const textColorClass = isHeaderSolid ? "text-foreground" : "text-white";

  return (
    <div className="relative w-full z-50">
      <PromoBanner />

      <div className="relative">
        <TopInfoBar />

        <div className="sticky top-0 left-0 right-0 z-50 h-0 overflow-visible">
          <motion.header
            initial={{ y: 0 }}
            animate={{ y: (!isScrolled || visible) ? 0 : -100 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            onMouseLeave={() => setActiveMegaMenu(null)}
            className={`relative w-full transition-colors duration-300 ${isHeaderSolid ? 'bg-white shadow-sm' : 'bg-transparent shadow-none'}`}
          >
            <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              {/* Logo */}
              <div className="flex-shrink-0 flex items-center">
                <Link href="/" className={`text-2xl font-black tracking-tighter hover:opacity-80 transition-opacity uppercase ${textColorClass}`}>
                  {useSystemStore.getState().getSetting('site.logo_image') ? (
                    <img
                      src={useSystemStore.getState().getSetting('site.logo_image')}
                      alt={useSystemStore.getState().getSetting('site.name', 'KYUBEE')}
                      className={`h-14 w-auto object-contain transition-all duration-300 ${!isHeaderSolid ? 'invert mix-blend-screen' : 'mix-blend-multiply'}`}
                    />
                  ) : (
                    <>
                      {useSystemStore.getState().getSetting('site.name', 'KYUBEE')}
                      <span className="text-[#548cfc]">.</span>
                    </>
                  )}
                </Link>
              </div>

              {/* Desktop Nav */}
              <div className="hidden md:flex items-center space-x-10 h-full">
                {navItems.map((item) => (
                  <div
                    key={item.name}
                    className="h-full flex items-center px-1"
                    onMouseEnter={() => setActiveMegaMenu(item.name)}
                  >
                    <Link
                      href={item.href}
                      className={`text-[14px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5 transition-colors duration-200 ${textColorClass} hover:opacity-70`}
                    >
                      {t(item.name)}
                      {item.megaMenu && (
                        <ChevronDown size={14} className={`transition-transform duration-300 ${activeMegaMenu === item.name ? "rotate-180" : ""}`} />
                      )}
                    </Link>
                  </div>
                ))}
              </div>

              {/* Icons */}
              <div className="hidden md:flex items-center space-x-6">
                <div className="relative flex items-center">
                  <button onClick={() => setIsSearchOpen(true)} className={`${textColorClass} transition-all z-10 hover:scale-125`}>
                    <Search size={22} strokeWidth={2.5} />
                  </button>
                </div>

                <div className="relative">
                  <button
                    onClick={isAuthenticated ? openUserDrawer : () => setIsAuthModalOpen(true)}
                    className={`transition-all ${textColorClass} hover:scale-125`}
                  >
                    <User size={22} strokeWidth={2.5} />
                  </button>
                </div>

                <Link
                  href="/wishlist"
                  className={`relative transition-all focus-visible:ring-2 focus-visible:ring-[#548cfc] ${textColorClass} hover:scale-125`}
                >
                  <Heart size={22} strokeWidth={2.5} />
                  {wishlistCount > 0 && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-black rounded-full h-[18px] min-w-[18px] flex items-center justify-center px-1 border-2 border-white"
                    >
                      {wishlistCount}
                    </motion.span>
                  )}
                </Link>

                <button
                  onClick={openCartDrawer}
                  className={`relative transition-all focus-visible:ring-2 focus-visible:ring-[#548cfc] ${textColorClass} hover:scale-125`}
                >
                  <ShoppingBag size={22} strokeWidth={2.5} />
                  {itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -top-1.5 -right-2 bg-[#548cfc] text-white text-[10px] font-black rounded-full h-[18px] min-w-[18px] flex items-center justify-center px-1 border-2 border-white"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </button>
              </div>

              {/* Mobile Menu Button */}
              <div className="md:hidden flex items-center gap-5">
                <Link
                  href="/wishlist"
                  className={`relative transition-all focus-visible:ring-2 focus-visible:ring-[#548cfc] ${textColorClass} hover:scale-125`}
                >
                  <Heart size={26} strokeWidth={2.5} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-background shadow-lg">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={openCartDrawer}
                  className={`relative transition-all focus-visible:ring-2 focus-visible:ring-[#548cfc] ${textColorClass} hover:scale-125`}
                >
                  <ShoppingBag size={26} strokeWidth={2.5} />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#548cfc] text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-background shadow-lg">
                      {itemCount}
                    </span>
                  )}
                </button>
                <button onClick={() => setIsOpen(!isOpen)} className={`hover:text-[#548cfc] transition-colors ${textColorClass}`}>
                  {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>

            {/* Mega Menu Dropdown */}
            <div className="hidden md:block">
              <AnimatePresence>
                {activeMegaMenu && (() => {
                  const activeItem = navItems.find((i: any) => i.name === activeMegaMenu);
                  if (!activeItem?.megaMenu) return null;
                  
                  const isGrid = activeItem.megaMenu.layout === 'grid';
                  
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute top-full left-0 right-0 z-40 flex justify-center pointer-events-none"
                      onMouseEnter={() => setActiveMegaMenu(activeMegaMenu)}
                      onMouseLeave={() => { setActiveMegaMenu(null); setActiveSeries(null) }}
                    >
                      <div className={`w-full bg-white shadow-[0_8px_40px_rgba(0,0,0,0.08)] border-t border-gray-100 pointer-events-auto ${isGrid ? '' : 'max-w-[1600px]'}`}>

                        {/* ── NEW RELEASE: Grid Layout ── */}
                        {(() => {
                          if (isGrid) {
                            return (
                              <div className="py-8 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
                              {newReleases.length === 0 ? (
                                <div className="flex items-center justify-center h-48 text-gray-300 text-sm font-medium">
                                  {t('menu.loading_latest')}
                                </div>
                              ) : (
                                <div className="grid grid-cols-6 gap-x-5 gap-y-8">
                                  {newReleases.slice(0, 6).map((product) => (
                                    <Link
                                      key={product.id}
                                      href={`/product/${product.id}`}
                                      onClick={() => setActiveMegaMenu(null)}
                                      className="group flex flex-col"
                                    >
                                      <div className="aspect-square bg-[#fafafa] border border-[#efefef] flex items-center justify-center relative mb-4 p-4 group-hover:border-gray-300 transition-colors">
                                        <img
                                          src={product.imageUrl || '/placeholder-product.png'}
                                          alt={product.productName}
                                          className="max-w-full max-h-full object-contain group-hover:-translate-y-1 transition-transform duration-300"
                                        />
                                      </div>
                                      <p className="text-[10.5px] text-[#333] leading-[1.4] line-clamp-2 mb-1 transition-colors">
                                        {product.productName}
                                      </p>
                                      <p className="text-[10.5px] text-[#888]">
                                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                                      </p>
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      })()}

                      {/* ── SPLIT LAYOUT ── */}
                      {(() => {
                        if (activeItem?.megaMenu?.layout === 'split') {
                          return (
                            <div className="w-full px-4 sm:px-6 lg:px-8">
                              <div className="flex w-full" style={{ minHeight: '480px' }}>

                              {/* ── Left Sidebar ── */}
                              <div className="w-[220px] flex-shrink-0 bg-white py-2 border-r border-gray-100">
                                {(() => {
                                  const parentName = activeMegaMenu?.includes('nav.')
                                    ? activeMegaMenu.split('.').pop()?.toLowerCase()
                                    : activeMegaMenu?.toLowerCase();

                                  const parentCat = dbCategories.find(
                                    c => c.name.toLowerCase() === parentName && !c.parentId
                                  );

                                  const subCategories = parentCat
                                    ? dbCategories
                                        .filter(c => c.parentId === parentCat.id)
                                        .sort((a, b) => a.sortIndex - b.sortIndex)
                                    : [];

                                  if (subCategories.length === 0) {
                                    return (
                                      <p className="px-5 py-4 text-[11px] text-gray-400 italic">
                                        {t('menu.no_subcategories')}
                                      </p>
                                    );
                                  }

                                  return subCategories.map((sub, idx) => {
                                    const currentActiveId = activeSeries
                                      ? Number(activeSeries)
                                      : subCategories[0]?.id;
                                    const isActive = currentActiveId === sub.id;

                                    const nameUpper = sub.name.toUpperCase();
                                    const isHot = nameUpper.includes('HOT');
                                    const isNew = nameUpper.includes('NEW') && !isHot;

                                    // Thêm divider trước các mục filter (CONNECTIVITY, SIZE, ...)
                                    // Điều chỉnh điều kiện này theo dữ liệu thực tế của bạn
                                    const isFilterSection =
                                      nameUpper === 'CONNECTIVITY' ||
                                      nameUpper === 'SIZE' ||
                                      nameUpper === 'SWITCH TYPE' ||
                                      nameUpper === 'CASE MATERIAL' ||
                                      nameUpper === 'FEATURE';
                                    const prevSub = subCategories[idx - 1];
                                    const showDivider =
                                      isFilterSection &&
                                      prevSub &&
                                      !prevSub.name.toUpperCase().match(/CONNECTIVITY|SIZE|SWITCH TYPE|CASE MATERIAL|FEATURE/);

                                    return (
                                      <div key={sub.id}>
                                        {showDivider && (
                                          <div className="h-px bg-gray-100 my-1.5 mx-0" />
                                        )}
                                        <button
                                          onMouseEnter={() => {
                                            setActiveSeries(String(sub.id));
                                            handleFetchCategoryProducts(sub.id);
                                          }}
                                          className={`
                                            group w-full flex items-center justify-between
                                            px-[18px] py-[10px] text-left
                                            transition-colors duration-100
                                            ${isActive
                                              ? 'bg-[#f4f8ff] text-[#111]'
                                              : 'text-[#222] hover:bg-[#f4f8ff]'
                                            }
                                          `}
                                        >
                                          <span className="relative inline-block text-[11.5px] uppercase tracking-[0.06em] font-normal">
                                            {t(sub.name.replace(/\s*(HOT|NEW)\s*/gi, '').trim())}
                                            <span 
                                              className={`absolute left-0 -bottom-0.5 h-[1px] bg-[#111] transition-all duration-300 ease-out ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`}
                                            />
                                          </span>
                                          {isHot && (
                                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-[2px] text-white bg-[#ee5555] leading-none tracking-wider">
                                              HOT
                                            </span>
                                          )}
                                          {isNew && (
                                            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-[2px] text-white bg-[#2266dd] leading-none tracking-wider">
                                              NEW
                                            </span>
                                          )}
                                        </button>
                                      </div>
                                    );
                                  });
                                })()}
                              </div>

                              {/* ── Right Product Grid ── */}
                              <div className="flex-1 min-w-0 px-8 py-6 bg-white overflow-y-auto">
                                <AnimatePresence mode="wait">
                                  <motion.div
                                    key={activeSeries || 'default'}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.12 }}
                                    className="grid grid-cols-5 gap-x-5 gap-y-7"
                                  >
                                    {(() => {
                                      const currentId = activeSeries
                                        ? Number(activeSeries)
                                        : dbCategories.find(c => {
                                            const parentName = activeMegaMenu?.includes('nav.')
                                              ? activeMegaMenu.split('.').pop()?.toLowerCase()
                                              : activeMegaMenu?.toLowerCase();
                                            const parent = dbCategories.find(p => p.name.toLowerCase() === parentName && !p.parentId);
                                            return parent && c.parentId === parent.id;
                                          })?.id ?? 0;

                                      const products = categoryProducts[currentId] || [];

                                      if (loadingProducts && !categoryProducts[currentId]) {
                                        return (
                                          <div className="col-span-5 flex items-center justify-center h-48 text-gray-300 text-sm">
                                            {t('menu.loading_products')}
                                          </div>
                                        );
                                      }

                                      if (products.length === 0 && currentId !== 0) {
                                        return (
                                          <div className="col-span-5 flex items-center justify-center h-48 text-gray-300 text-sm">
                                            {t('menu.no_products_in_series')}
                                          </div>
                                        );
                                      }

                                      return products.map((product) => (
                                        <Link
                                          key={product.id}
                                          href={`/product/${product.id}`}
                                          onClick={() => { setActiveMegaMenu(null); setActiveSeries(null); }}
                                          className="group flex flex-col"
                                        >
                                          {/* Image */}
                                          <div className="aspect-[4/3] w-full flex items-center justify-center p-2 transition-transform duration-300 group-hover:-translate-y-1">
                                            <img
                                              src={product.imageUrl || '/placeholder-product.png'}
                                              alt={product.productName}
                                              className="max-w-[95%] max-h-[95%] object-contain"
                                            />
                                          </div>

                                          {/* Name */}
                                          <p className="text-[10.5px] text-[#333] leading-[1.4] mt-[7px] line-clamp-2 transition-colors duration-150">
                                            {product.productName}
                                          </p>

                                          {/* Price */}
                                          <p className="text-[10.5px] text-[#888] mt-1">
                                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                                          </p>
                                        </Link>
                                      ));
                                    })()}
                                  </motion.div>
                                </AnimatePresence>
                              </div>

                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}

                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="md:hidden overflow-hidden bg-white border-b border-border shadow-xl absolute top-full left-0 right-0 max-h-[80vh] overflow-y-auto"
                >
                  <div className="px-4 py-6 space-y-4">
                    <div className="relative mb-6">
                      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50" />
                      <input
                        type="text"
                        placeholder={t('ui.search').toUpperCase()}
                        className="w-full bg-secondary border border-border rounded-[12px] py-3 pl-10 pr-4 text-xs font-bold text-foreground uppercase tracking-widest focus:outline-none focus:border-[#548cfc]"
                      />
                    </div>

                    {navItems.map((item) => (
                      <div key={item.name}>
                        <div className="flex items-center justify-between py-2 border-b border-border">
                          <Link
                            href={item.href}
                            className="text-lg font-black uppercase tracking-widest text-foreground hover:text-[#548cfc]"
                            onClick={() => setIsOpen(false)}
                          >
                            {t(item.name)}
                          </Link>
                        </div>
                      </div>
                    ))}

                    <div className="pt-6 mt-6 border-t border-border">
                      {!isAuthenticated ? (
                        <button
                          onClick={() => { setIsAuthModalOpen(true); setIsOpen(false); }}
                          className="w-full text-center bg-[#548cfc] text-white font-black uppercase tracking-widest py-4 rounded-[12px] hover:bg-black transition-colors"
                        >
                          {t('ui.login').toUpperCase() + " / " + t('auth.register_btn').toUpperCase()}
                        </button>
                      ) : (
                        <div className="space-y-4">
                          <Link
                            href="/profile"
                            className="flex items-center gap-3 px-4 py-4 bg-secondary rounded-[12px] border border-border hover:border-[#548cfc] transition-colors"
                            onClick={() => setIsOpen(false)}
                          >
                            <div className="w-10 h-10 rounded-full bg-white border border-border flex items-center justify-center text-sm font-bold text-[#548cfc]">
                              {user?.username?.charAt(0).toUpperCase()}
                            </div>
                             <div>
                              <p className="text-[10px] text-foreground/50 uppercase tracking-widest font-bold">{t('ui.account')}</p>
                              <span className="font-black text-foreground">{user?.username}</span>
                            </div>
                          </Link>
                           <Link
                            href="/settings"
                            className="block px-4 py-3 text-sm font-bold uppercase tracking-widest text-foreground/70 hover:text-foreground hover:bg-secondary rounded-[12px] transition-colors"
                            onClick={() => setIsOpen(false)}
                          >
                            {t('ui.settings')}
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="w-full px-4 py-4 text-[11px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/5 rounded-[12px] transition-all flex items-center gap-3"
                          >
                            <div className="w-10 h-10 rounded-full bg-red-500/5 flex items-center justify-center">
                              <LogOut size={18} strokeWidth={2.5} />
                            </div>
                             {t('ui.logout').toUpperCase()}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.header>
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      <UserDrawer />
      <CartDrawer />
      <SearchDrawer isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  )
}
