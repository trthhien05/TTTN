'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { ProductDetailResponse } from '@/lib/api'
import { useCartStore } from '@/store/cartStore'
import { 
  ShoppingBag, 
  ChevronRight, 
  Plus, 
  Minus, 
  Star, 
  ChevronLeft,
  ZoomIn,
  AlertCircle,
  X,
  Heart
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTranslation } from '@/lib/i18n/useTranslation'
import { useWishlistStore } from '@/store/wishlistStore'
import { Product } from '@/lib/api'

const FacebookIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)

const TwitterIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm5.894 8.221l-3.321 4.5 3.909 5.17h-3.064l-2.399-3.136-2.769 3.136h-1.328l3.522-4.773-3.766-4.897h3.141l2.176 2.84 2.571-2.84h1.328zm-3.323 8.65h1.229l-6.843-9.068h-1.305l6.919 9.068z"/>
  </svg>
)

const PinterestIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.401.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.923 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/>
  </svg>
)

interface ProductClientProps {
  productDetail: ProductDetailResponse
}

export default function ProductClient({ productDetail }: ProductClientProps) {
  const { t, langCode } = useTranslation()
  const { addItem } = useCartStore()
  const { toggleItem, isInWishlist } = useWishlistStore()

  const product = useMemo<Product>(() => ({
    id: productDetail.id,
    productName: productDetail.productName,
    sku: productDetail.sku,
    price: productDetail.basePrice,
    costPrice: productDetail.basePrice,
    discription: productDetail.description || '',
    categoryId: productDetail.categoryId,
    brandId: productDetail.brandId,
    stockLevel: productDetail.stockLevel,
    imageUrl: productDetail.mainImageUrl,
    hoverImageUrl: productDetail.hoverImageUrl,
    galleryImages: JSON.stringify(productDetail.galleryImages),
    status: productDetail.status,
    availability: productDetail.stockLevel > 0 ? 1 : 0
  }), [productDetail])
  const router = useRouter()
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<'description' | 'specs'>('description')
  const [showStickyBar, setShowStickyBar] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const thumbnailRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const [variantImageOverrideUrl, setVariantImageOverrideUrl] = useState<string | null>(null);

  // Lightbox States
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const isWishlisted = mounted ? isInWishlist(product.id) : false;

  const handleSetImageIndex = (newIndex: number) => {
    setVariantImageOverrideUrl(null); // Clear override when selecting general thumbnails
    setDirection(newIndex > activeImageIndex ? 1 : -1);
    setActiveImageIndex(newIndex);
  };
  
  // Track scrolling for sticky bottom bar
  useEffect(() => {
    const handleScroll = () => {
      setShowStickyBar(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper to normalize legacy lowercase keys
  const normalizeAttributes = (attrStr: string) => {
    try {
      const attr = JSON.parse(attrStr);
      const normalized: Record<string, string> = {};
      Object.entries(attr).forEach(([k, v]) => {
        let nk = k.trim();
        if (nk.toLowerCase() === 'color') nk = 'Color';
        if (nk.toLowerCase() === 'size') nk = 'Switch Type';
        if (nk.toLowerCase() === 'switch type') nk = 'Switch Type';
        normalized[nk] = v as string;
      });
      return normalized;
    } catch {
      return {};
    }
  };

  // Parse options and variants
  const parsedOptions = useMemo(() => {
    // If backend provides no options, dynamically generate them from variants
    if (!productDetail.options || productDetail.options.length === 0) {
      if (!productDetail.variants || productDetail.variants.length === 0) return [];
      
      const optionsMap = new Map<string, Set<string>>();
      
      productDetail.variants.forEach(variant => {
        const attr = normalizeAttributes(variant.attributes);
        Object.entries(attr).forEach(([key, value]) => {
          if (!value) return; // ignore empty
          if (!optionsMap.has(key)) {
            optionsMap.set(key, new Set());
          }
          optionsMap.get(key)!.add(value as string);
        });
      });

      return Array.from(optionsMap.entries()).map(([name, valuesSet], index) => ({
        id: index,
        productId: productDetail.id,
        name: name,
        optionValues: JSON.stringify(Array.from(valuesSet)),
        parsedValues: Array.from(valuesSet)
      }));
    }

    return productDetail.options.map(opt => ({
      ...opt,
      parsedValues: JSON.parse(opt.optionValues) as string[]
    }));
  }, [productDetail]);

  const initialVariant = productDetail.variants.find(v => v.isDefault) || productDetail.variants[0];

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    if (initialVariant) {
      return normalizeAttributes(initialVariant.attributes);
    }
    return {};
  });

  const currentVariant = useMemo(() => {
    return productDetail.variants.find(v => {
      const attr = normalizeAttributes(v.attributes);
      return Object.entries(selectedOptions).every(([key, val]) => attr[key] === val);
    }) || null;
  }, [selectedOptions, productDetail.variants]);

  const allMedia = useMemo(() => {
    const media: any[] = [];
    if (productDetail.images && productDetail.images.length > 0) {
      // Filter out images that belong to specific variants
      const generalImages = productDetail.images.filter(img => img.variantId === null);
      
      const sortedImages = [...generalImages].sort((a, b) => a.displayOrder - b.displayOrder);
      sortedImages.forEach(img => {
        media.push({ type: 'image', url: img.url, id: img.id, variantId: img.variantId });
      });
      
      // Fallback in case all images belong to variants and generalImages is empty
      if (media.length === 0) {
        const sortedAll = [...productDetail.images].sort((a, b) => a.displayOrder - b.displayOrder);
        sortedAll.forEach(img => {
          media.push({ type: 'image', url: img.url, id: img.id, variantId: img.variantId });
        });
      }
    } else {
      media.push({ type: 'image', url: '/placeholder-product.jpg', id: 1, variantId: null });
    }
    return media;
  }, [productDetail]);

  // Sync image with selected variant and override the main display image
  useEffect(() => {
    if (currentVariant) {
      const variantImgUrl = currentVariant.imageUrl || (currentVariant.images && currentVariant.images.length > 0 ? currentVariant.images[0].url : null);
      if (variantImgUrl) {
        setVariantImageOverrideUrl(variantImgUrl);
      }
    }
  }, [currentVariant?.id]); // Note: Do not add activeImageIndex to deps to allow manual clicking

  const lightboxMedia = useMemo(() => {
    const list = [...allMedia];
    if (variantImageOverrideUrl) {
      const exists = list.some(m => m.url === variantImageOverrideUrl);
      if (!exists) {
        list.unshift({ type: 'image', url: variantImageOverrideUrl, id: -1, variantId: null });
      }
    }
    return list;
  }, [allMedia, variantImageOverrideUrl]);

  useEffect(() => {
    if (thumbnailRefs.current[activeImageIndex]) {
      thumbnailRefs.current[activeImageIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [activeImageIndex]);

  const handleAddToCart = async () => {
    try {
      if (currentVariant) {
        await addItem({
          id: productDetail.id,
          variantId: currentVariant.id,
          quantity: quantity,
          attributes: currentVariant.attributes
        });
      } else {
        await addItem({
          id: productDetail.id,
          quantity: quantity
        });
      }
    } catch (error: any) {
      console.error("Failed to add to cart", error);
      setErrorMsg(error.message || "Không thể thêm sản phẩm vào giỏ hàng.");
      setTimeout(() => {
        setErrorMsg(null);
      }, 4000);
    }
  };

  const handleBuyNow = async () => {
    try {
      if (currentVariant) {
        await addItem({
          id: productDetail.id,
          variantId: currentVariant.id,
          quantity: quantity,
          attributes: currentVariant.attributes
        });
      } else {
        await addItem({
          id: productDetail.id,
          quantity: quantity
        });
      }
      router.push('/checkout');
    } catch (error: any) {
      console.error("Failed to buy now", error);
      setErrorMsg(error.message || "Không thể thực hiện mua ngay.");
      setTimeout(() => {
        setErrorMsg(null);
      }, 4000);
    }
  };

  const handlePrevImage = () => {
    setVariantImageOverrideUrl(null);
    handleSetImageIndex(activeImageIndex > 0 ? activeImageIndex - 1 : allMedia.length - 1);
  };

  const handleNextImage = () => {
    setVariantImageOverrideUrl(null);
    handleSetImageIndex(activeImageIndex < allMedia.length - 1 ? activeImageIndex + 1 : 0);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] font-sans text-gray-900 pb-24">
      {/* Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#ebebeb] flex flex-col items-center justify-center p-4 md:p-8"
          >
            {/* Close Button */}
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors z-20 cursor-pointer text-gray-700"
            >
              <X size={20} />
            </button>

            {/* Main Image Container */}
            <div className="relative w-full max-w-4xl h-[70vh] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={`lightbox-${lightboxIndex}`}
                  src={lightboxMedia[lightboxIndex]?.url}
                  alt=""
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="max-w-full max-h-full object-contain select-none rounded-lg"
                />
              </AnimatePresence>
            </div>

            {/* Pagination Controls Pill */}
            <div className="mt-8 flex items-center gap-6 bg-white border border-gray-200 px-5 py-2.5 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.05)] text-sm text-gray-800 font-medium">
              <button
                onClick={() => setLightboxIndex(prev => (prev > 0 ? prev - 1 : lightboxMedia.length - 1))}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-600"
              >
                <ChevronLeft size={18} />
              </button>
              
              <span className="select-none min-w-[50px] text-center">
                {lightboxIndex + 1} / {lightboxMedia.length}
              </span>

              <button
                onClick={() => setLightboxIndex(prev => (prev < lightboxMedia.length - 1 ? prev + 1 : 0))}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-600"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 bg-red-500/90 text-white rounded-xl shadow-[0_10px_30px_rgba(239,68,68,0.25)] border border-red-400/30 backdrop-blur-md max-w-md w-[calc(100%-2rem)] md:w-auto"
          >
            <AlertCircle size={20} className="shrink-0 animate-bounce" />
            <div className="flex-1 text-[14px] font-medium tracking-wide">
              {errorMsg}
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-32 pb-8">
        {/* Breadcrumb section */}
        <nav className="flex items-center space-x-2 text-xs text-neutral-500 font-medium font-montserrat mb-8 select-none">
          <Link href="/" className="hover:underline hover:text-black transition-colors">
            {langCode === 'EN' ? 'Home' : 'Trang chủ'}
          </Link>
          <span>•</span>
          <Link href="/collections/shop-all" className="hover:underline hover:text-black transition-colors">
            {langCode === 'EN' ? 'Collections' : 'Bộ sưu tập'}
          </Link>
          <span>•</span>
          <span className="text-neutral-800 font-semibold truncate max-w-[200px] sm:max-w-none">
            {productDetail.productName}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 items-start">
          <div className="flex gap-4">
            <div className="hidden md:flex flex-col gap-2 w-[72px] shrink-0 max-h-[700px] overflow-y-auto no-scrollbar">
              {allMedia.map((media, idx) => (
                <button
                  key={idx}
                  ref={el => { thumbnailRefs.current[idx] = el; }}
                  onClick={() => handleSetImageIndex(idx)}
                  className={`relative w-full aspect-square rounded-md overflow-hidden border-2 bg-white transition-all ${
                    activeImageIndex === idx ? 'border-black' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {media.type === 'video' ? (
                    <div className="w-full h-full relative bg-black flex items-center justify-center">
                      <video src={media.url} className="w-full h-full object-cover opacity-60" />
                      <div className="absolute inset-0 m-auto flex items-center justify-center">
                        <div className="w-8 h-8 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20">
                          <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-1" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img src={media.url} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 relative bg-white border border-gray-100 rounded-xl overflow-hidden aspect-square flex items-center justify-center group">
              <button 
                onClick={handlePrevImage} 
                className="absolute left-4 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 shadow-sm z-20 transition-colors opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft size={20} className="text-gray-600" />
              </button>
              
              <AnimatePresence custom={direction} initial={false}>
                {variantImageOverrideUrl ? (
                  <motion.img
                    key={`img-variant-${variantImageOverrideUrl}`}
                    src={variantImageOverrideUrl}
                    alt={productDetail.productName}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="w-full h-full object-contain p-4 absolute inset-0 m-auto"
                  />
                ) : allMedia[activeImageIndex]?.type === 'video' ? (
                  <motion.video
                    key={`video-${activeImageIndex}`}
                    src={allMedia[activeImageIndex]?.url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="w-full h-full object-contain p-4 absolute inset-0 m-auto"
                  />
                ) : (
                  <motion.img
                    key={`img-${activeImageIndex}`}
                    src={allMedia[activeImageIndex]?.url}
                    alt={productDetail.productName}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="w-full h-full object-contain p-4 absolute inset-0 m-auto"
                  />
                )}
              </AnimatePresence>
              
              <button 
                onClick={handleNextImage} 
                className="absolute right-4 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 shadow-sm z-20 transition-colors opacity-0 group-hover:opacity-100"
              >
                <ChevronRight size={20} className="text-gray-600" />
              </button>

              <button 
                onClick={() => {
                  if (variantImageOverrideUrl) {
                    setLightboxIndex(0);
                  } else {
                    setLightboxIndex(activeImageIndex);
                  }
                  setIsLightboxOpen(true);
                }}
                className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors z-20 cursor-pointer"
              >
                <ZoomIn size={18} className="text-gray-600" />
              </button>
            </div>
          </div>

          <div className="lg:sticky lg:top-32 self-start flex flex-col">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 leading-tight mb-3">
              {productDetail.productName}
            </h1>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              {productDetail.description?.replace(/<[^>]*>?/gm, '')}
            </p>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex text-blue-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="currentColor" />
                ))}
              </div>
              <span className="text-sm text-gray-500">478 {t("product.reviews")}</span>
            </div>

            <div className="mb-6">
              <span className="text-3xl font-bold text-red-500">
                {formatCurrency(currentVariant?.price || productDetail.basePrice)}
              </span>
            </div>

            <ul className="space-y-2 mb-8">
              {productDetail.specifications && productDetail.specifications.length > 0 ? (
                productDetail.specifications.slice(0, 5).map((spec) => (
                  <li key={spec.id} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-gray-400 mt-0.5">•</span>
                    <span className="font-semibold text-gray-700">{spec.specKey}:</span>
                    <span>{spec.specValue}</span>
                  </li>
                ))
              ) : (
                [
                  "75% ANSI Layout & Knob Design",
                  "Upgraded Gasket-Mount Mechanical Keyboard",
                  "Triple Connection Modes & Multi-Device Tasking",
                  "Hot-swappable & Linear White Jade Switch",
                  "PBT Side-Printed Keycap & South-facing RGB"
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-gray-400 mt-0.5">•</span>
                    {feature}
                  </li>
                ))
              )}
            </ul>



            <div className="space-y-6 mb-8">
              {parsedOptions.length > 0 ? (
                parsedOptions.map(option => {
                  const isColor = option.name.toLowerCase().includes('color') || 
                                  option.name.toLowerCase().includes('màu') || 
                                  option.name.toLowerCase().includes('style');

                  return (
                    <div key={option.id}>
                      <div className="mb-3">
                        <span className="text-[14px] text-gray-500 font-medium">
                          {option.name === 'Color' ? t("product.color") : option.name === 'Switch Type' ? t("product.switch") : option.name}: <span className="text-gray-900 font-semibold ml-1">{selectedOptions[option.name]}</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {option.parsedValues.map(val => {
                          const variantForVal = productDetail.variants.find(v => {
                            const attr = normalizeAttributes(v.attributes);
                            return attr[option.name] === val;
                          });
                          
                          const isSelected = selectedOptions[option.name] === val;
                          const variantImgUrl = variantForVal?.imageUrl || (variantForVal?.images && variantForVal.images.length > 0 ? variantForVal.images[0].url : null);

                          if (isColor) {
                            return (
                              <button
                                key={val}
                                onClick={() => setSelectedOptions(prev => ({ ...prev, [option.name]: val }))}
                                className={`relative w-14 h-14 rounded-md overflow-hidden border-2 transition-all p-0.5 ${
                                  isSelected 
                                  ? 'border-blue-500 ring-1 ring-blue-500' 
                                  : 'border-gray-200 hover:border-gray-400'
                                }`}
                              >
                                {variantImgUrl ? (
                                  <img src={variantImgUrl} alt={val} className="w-full h-full object-cover rounded-sm" />
                                ) : (
                                  <div className="w-full h-full bg-gray-100 rounded-sm flex items-center justify-center text-[10px] text-gray-500 text-center leading-tight">
                                    {val}
                                  </div>
                                )}
                              </button>
                            )
                          }

                          return (
                            <button
                              key={val}
                              onClick={() => setSelectedOptions(prev => ({ ...prev, [option.name]: val }))}
                              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                                isSelected 
                                ? 'border-black text-black ring-1 ring-black' 
                                : 'border-gray-300 text-gray-700 hover:border-gray-400'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Mock Variant Options for Preview when Database has no options */
                <>
                  <div>
                    <div className="mb-3">
                      <span className="text-[14px] text-gray-500 font-medium">
                        Color: <span className="text-gray-900 font-semibold ml-1">Gradient Black</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4, 5].map((item, idx) => (
                        <button
                          key={item}
                          className={`relative w-14 h-14 rounded-md overflow-hidden border-2 transition-all p-0.5 ${
                            idx === 0 
                            ? 'border-blue-500 ring-1 ring-blue-500' 
                            : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          <img src="https://attackshark.com/cdn/shop/files/1_77a94d8d-9b16-43f1-b99b-64098906969c_300x.jpg?v=1708412678" alt="Mock" className="w-full h-full object-cover rounded-sm" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-3">
                      <span className="text-[14px] text-gray-500 font-medium">
                        Switch Type: <span className="text-gray-900 font-semibold ml-1">Linear White Jade Switch</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="px-4 py-2 rounded-lg border border-black text-black ring-1 ring-black text-sm font-medium transition-all">
                        Linear White Jade Switch
                      </button>
                      <button className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:border-gray-400 text-sm font-medium transition-all">
                        TTC Flame Red Switch
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Add to Cart Actions */}
            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                {/* Quantity Selector */}
                <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50 h-[50px]">
                  <button 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-12 h-full flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600 rounded-l-lg"
                  >
                    <Minus size={18} />
                  </button>
                  <input 
                    type="number" 
                    value={quantity} 
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="w-12 h-full bg-transparent text-center font-semibold focus:outline-none"
                  />
                  <button 
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-12 h-full flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600 rounded-r-lg"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                
                {/* Add to Cart Button */}
                <button 
                  onClick={handleAddToCart}
                  className="flex-1 h-[50px] bg-[#EAB308] hover:bg-[#d9a606] text-white rounded-lg font-bold text-[15px] tracking-wide uppercase transition-colors shadow-sm"
                >
                  {t("product.add_to_cart")}
                </button>

                {/* Add to Wishlist Button */}
                <button
                  onClick={() => toggleItem(product)}
                  className={`w-[50px] h-[50px] border rounded-lg flex items-center justify-center transition-all ${
                    isWishlisted
                      ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
                      : 'border-gray-300 text-gray-500 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                  title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <Heart size={20} className={isWishlisted ? "fill-red-500 text-red-500" : ""} />
                </button>
              </div>

              {/* Buy with Shop Button */}
              <button 
                onClick={handleBuyNow}
                className="w-full h-[50px] bg-[#5A31F4] text-white rounded-lg font-bold text-[15px] flex items-center justify-center hover:bg-[#4d2ad1] transition-colors shadow-sm uppercase tracking-wide"
              >
                {t("product.buy_now")}
              </button>
            </div>

            {/* Social Share */}
            <div className="flex items-center gap-3 mt-8 pt-6 border-t border-gray-100">
              <span className="text-[14px] font-semibold text-gray-900">{t("product.share")}</span>
              <div className="flex gap-2">
                <button className="text-[#1877F2] hover:opacity-80 transition-opacity">
                  <FacebookIcon />
                </button>
                <button className="text-black hover:opacity-80 transition-opacity">
                  <TwitterIcon />
                </button>
                <button className="text-[#E60023] hover:opacity-80 transition-opacity">
                  <PinterestIcon />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs & Specs */}
        <div className="mt-20 border-t border-gray-200 pt-10">
          <div className="flex space-x-10 border-b border-gray-200 mb-8">
            <button 
              onClick={() => setActiveTab('description')}
              className={`pb-4 text-[16px] font-semibold relative transition-colors ${
                activeTab === 'description' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t("product.description")}
              {activeTab === 'description' && <motion.div layoutId="tab" className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gray-900" />}
            </button>
            <button 
              onClick={() => setActiveTab('specs')}
              className={`pb-4 text-[16px] font-semibold relative transition-colors ${
                activeTab === 'specs' ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t("product.specifications")}
              {activeTab === 'specs' && <motion.div layoutId="tab" className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gray-900" />}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'description' ? (
              <motion.div 
                key="desc"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm prose max-w-none text-gray-600 text-[15px] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: productDetail.description }}
              />
            ) : (
              <motion.div 
                key="specs"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-x-12"
              >
                {productDetail.specifications.map(spec => (
                  <div key={spec.id} className="flex justify-between py-3.5 border-b border-gray-100 last:border-0">
                    <span className="font-semibold text-neutral-800 text-[13px] uppercase tracking-wider">{spec.specKey}</span>
                    <span className="text-neutral-600 font-medium text-[13px] text-right">{spec.specValue}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Sticky Bottom Bar (Appears on scroll) */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div 
            initial={{ y: 100, opacity: 0, x: '-50%' }}
            animate={{ y: 0, opacity: 1, x: '-50%' }}
            exit={{ y: 100, opacity: 0, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-6 left-1/2 w-[calc(100%-2rem)] max-w-5xl bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border border-gray-200 p-3 flex flex-col md:flex-row items-center justify-between gap-4 z-50"
          >
            <div className="flex items-center gap-4 flex-1">
              {(variantImageOverrideUrl || allMedia[activeImageIndex]?.url) && (
                <img 
                  src={variantImageOverrideUrl || allMedia[activeImageIndex].url} 
                  alt="Product" 
                  className="w-12 h-12 rounded-lg object-cover border border-gray-100 hidden sm:block" 
                />
              )}
              <div>
                <h3 className="font-bold text-gray-900 text-sm line-clamp-1">{productDetail.productName}</h3>
                <span className="text-[#ef4444] font-bold text-sm">
                  {formatCurrency(currentVariant?.price || productDetail.basePrice)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              {/* Simplified variant display for sticky bar */}
              <div className="hidden lg:flex text-sm text-gray-500 border-r border-gray-200 pr-3 mr-1">
                {Object.values(selectedOptions).join(', ')}
              </div>
              
              <button 
                onClick={handleAddToCart}
                className="flex-1 md:flex-none px-8 h-[42px] bg-[#EAB308] hover:bg-[#d9a606] text-white rounded-lg font-bold text-[14px] tracking-wide uppercase transition-colors whitespace-nowrap"
              >
                {t("product.add_to_cart")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}
