"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { getBanners, Banner } from "@/lib/api"

export function PromoBanner() {
  const [promoBanner, setPromoBanner] = useState<Banner | null>(null);

  useEffect(() => {
    async function fetchPromoBanner() {
      try {
        const banners = await getBanners();
        const promo = banners.find(b => b.type === "TOP_PROMO");
        if (promo) {
          setPromoBanner(promo);
        }
      } catch (e) {
        console.error("Failed to fetch promo banner", e);
      }
    }
    fetchPromoBanner();
  }, []);

  if (!promoBanner) return null;

  return (
    <Link href={promoBanner.linkUrl || "/promotions"} className="block w-full h-[40px] md:h-[60px] relative overflow-hidden bg-black">
      <img 
        src={promoBanner.imageUrl} 
        alt={promoBanner.title || "Promotion Banner"} 
        className="w-full h-full object-cover"
      />
    </Link>
  )
}
