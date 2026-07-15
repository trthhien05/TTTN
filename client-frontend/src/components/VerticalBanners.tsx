"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { getBanners, Banner } from "@/lib/api"

const fallbackCategories = [
  {
    id: 1,
    title: "CHUỘT GAMING",
    image: "https://attackshark.com/cdn/shop/files/pc_1_d758c5f5-f763-4ba9-8eed-666324fa68ff_800x.jpg",
    link: "/categories?id=1",
    subtitle: "Precision Tracking"
  },
  {
    id: 2,
    title: "BÀN PHÍM CƠ",
    image: "https://attackshark.com/cdn/shop/files/k85_2_eb239c05-e10c-43f1-b9ff-2101ba07c72f_800x.jpg",
    link: "/categories?id=2",
    subtitle: "Tactile Response"
  },
  {
    id: 3,
    title: "TAI NGHE GAMING",
    image: "https://attackshark.com/cdn/shop/products/32_6702e863-7186-4f7f-8ea8-39659b8d9600.jpg",
    link: "/categories?id=3",
    subtitle: "Immersive Audio"
  },
  {
    id: 4,
    title: "PHỤ KIỆN",
    image: "https://attackshark.com/cdn/shop/files/c8e547343fe8d348a4c3f58a5fcdb4fb.jpg",
    link: "/categories?id=4",
    subtitle: "Enhance Setup"
  }
]

export function VerticalBanners() {
  const [hoveredIndex, setHoveredIndex] = useState<number>(0)
  const [categories, setCategories] = useState<any[]>(fallbackCategories)

  useEffect(() => {
    async function fetchVerticalBanners() {
      const banners: Banner[] = await getBanners();
      const vertBanners = banners.filter(b => b.type === "VERTICAL");
      if (vertBanners.length > 0) {
        const dynamicCats = vertBanners.map(b => ({
          id: b.id,
          title: b.title,
          image: b.imageUrl,
          link: b.linkUrl || "/collections/shop-all-new",
          subtitle: "KHÁM PHÁ NGAY"
        }));
        setCategories(dynamicCats);
      }
    }
    fetchVerticalBanners();
  }, []);

  if (!categories || categories.length === 0) return null;

  return (
    <section className="bg-background py-16 hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-5xl font-black text-foreground uppercase tracking-tighter mb-10 text-center">
          KHÁM PHÁ <span className="text-[#548cfc]">DANH MỤC</span>
        </h2>
        <div className="flex h-[500px] gap-2">
          {categories.map((cat, index) => {
            const isHovered = hoveredIndex === index
            return (
              <motion.div
                key={cat.id}
                onMouseEnter={() => setHoveredIndex(index)}
                className="relative h-full overflow-hidden rounded-[12px] cursor-pointer bg-card border border-border shadow-sm"
                animate={{
                  flex: isHovered ? 4 : 1
                }}
                transition={{ duration: 0.4, ease: "circOut" }}
              >
                <Link href={cat.link} className="block w-full h-full relative">
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img 
                      src={cat.image} 
                      alt={cat.title} 
                      className={`w-full h-full object-cover transition-all duration-700 ${isHovered ? 'scale-105 opacity-90' : 'opacity-40 grayscale'}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Content for inactive state */}
                  {!isHovered && (
                    <div className="absolute inset-0 flex items-end justify-center pb-8 opacity-100">
                      <div className="whitespace-nowrap -rotate-90 origin-center text-white/40 font-black text-xl uppercase tracking-widest translate-y-20">
                        {cat.title}
                      </div>
                    </div>
                  )}

                  {/* Content for active state */}
                  {isHovered && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 }}
                      className="absolute inset-x-0 bottom-0 p-8 flex justify-between items-end"
                    >
                      <div>
                        <p className="text-white/60 font-bold text-sm tracking-widest uppercase mb-2">{cat.subtitle}</p>
                        <h3 className="text-white font-black text-4xl uppercase tracking-tighter drop-shadow-lg">{cat.title}</h3>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center -translate-y-2">
                        <ArrowUpRight size={24} />
                      </div>
                    </motion.div>
                  )}
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
