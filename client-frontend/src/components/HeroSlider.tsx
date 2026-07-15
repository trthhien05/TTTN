"use client"

import React, { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
import Link from "next/link"
import { ChevronRight, ChevronLeft } from "lucide-react"
import { getBanners, Banner } from "@/lib/api"

const fallbackSlides = [
  {
    image: "https://attackshark.com/cdn/shop/files/pc_cff4f3b2-659f-4318-8742-0fbc4efb3438_1800x.jpg?v=1733221370",
    title: "X11 ULTRA\nCARBON FIBER MOUSE",
    subtitle: "ATTACK SHARK",
    link: "/collections/shop-all-new",
    primary: true
  },
  {
    image: "https://attackshark.com/cdn/shop/files/K85_4dcf9a77-3ea2-40e0-bfea-e7b36f731174_1800x.jpg",
    title: "R68 HE SERIES\nCarbon Fiber Keyboard",
    subtitle: "ATTACK SHARK",
    link: "/collections/shop-all-new",
    primary: false
  },
  {
    image: "https://attackshark.com/cdn/shop/files/X3-green_1800x.jpg?v=1708420658",
    title: "V8 SERIES\nNORDIC 54L15",
    subtitle: "ATTACK SHARK",
    link: "/collections/shop-all-new",
    primary: false
  },
  {
    image: "https://attackshark.com/cdn/shop/files/X6_banner_1_1800x.jpg?v=1710405230",
    title: "R85 HE SERIES",
    subtitle: "ATTACK SHARK",
    link: "/collections/shop-all-new",
    primary: false,
    center: true
  },
  {
    image: "https://attackshark.com/cdn/shop/files/R11_banner_1800x.jpg",
    title: "R11 ULTRA CARBON FIBER GAMING MOUSE",
    subtitle: "ATTACK SHARK",
    link: "/collections/shop-all-new",
    primary: false
  }
]

export function HeroSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 6000 })])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [slides, setSlides] = useState<any[]>(fallbackSlides)

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi])
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi, setSelectedIndex])

  useEffect(() => {
    async function fetchSliderBanners() {
      const banners: Banner[] = await getBanners();
      const heroBanners = banners.filter(b => b.type === "HERO_SLIDER");
      if (heroBanners.length > 0) {
        // Map API data to slide format
        const dynamicSlides = heroBanners.map((b, idx) => {
          // Support [CENTER] tag for alignment
          const isCenter = b.title.includes("[CENTER]");
          const cleanTitle = b.title.replace("[CENTER]", "").trim();
          
          // Support "Subtitle | Title Line 1 | Title Line 2" format
          const parts = cleanTitle.split("|").map(p => p.trim());
          let subtitle = "KYUBEE";
          let mainTitle = cleanTitle;
          
          if (parts.length > 1) {
            subtitle = parts[0];
            mainTitle = parts.slice(1).join("\n");
          }

          return {
            image: b.imageUrl,
            title: mainTitle,
            subtitle: subtitle,
            link: b.linkUrl || "/collections/shop-all-new",
            primary: idx === 0,
            center: isCenter
          };
        });
        setSlides(dynamicSlides);
      }
    }
    fetchSliderBanners();
  }, []);

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
  }, [emblaApi, onSelect])

  return (
    <div className="relative w-full aspect-video md:h-[85vh] lg:h-screen overflow-hidden bg-white" ref={emblaRef}>
      <div className="flex h-full">
        {slides.map((slide, index) => (
          <div key={index} className="flex-[0_0_100%] min-w-0 relative h-full">
            <div className="absolute inset-0">
              <img 
                src={slide.image} 
                alt={slide.title} 
                className="w-full h-full object-contain md:object-cover object-center brightness-[1.05] contrast-[1.05]"
              />
              {/* Ultra-subtle overlay for premium feel */}
              <div className={`absolute inset-0 ${slide.center ? 'bg-black/20' : 'bg-gradient-to-r from-black/40 via-black/10 to-transparent'}`}></div>
            </div>

            {/* Content overlay */}
            <div className={`absolute inset-0 flex flex-col justify-center max-w-[1600px] mx-auto px-6 lg:px-12 ${slide.center ? 'items-center text-center' : ''}`}>
              <p className={`text-white/90 font-medium tracking-widest uppercase text-sm md:text-base animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 ${slide.center ? 'mb-2' : 'mb-4'}`}>
                {slide.subtitle}
              </p>
              <h1 className={`text-4xl md:text-5xl lg:text-6xl font-sans font-semibold text-white tracking-wide max-w-2xl leading-[1.15] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 whitespace-pre-line ${slide.center ? 'mx-auto mb-6' : 'mb-8'}`}>
                {slide.title
                  .replace(" CARBON", "\nCARBON")
                  .replace(" Carbon", "\nCarbon")
                  .replace(" NORDIC", "\nNORDIC")
                  .replace(" Nordic", "\nNordic")
                  .replace(" GAMING MOUSE", "\nGAMING MOUSE")
                  .replace(" Gaming Mouse", "\nGaming Mouse")}
              </h1>
              <div className={`animate-in fade-in slide-in-from-bottom-12 duration-700 delay-300 ${slide.center ? 'flex justify-center w-full' : ''}`}>
                <Link 
                  href={slide.link} 
                  className={`inline-flex items-center justify-center bg-white text-black hover:bg-black hover:text-white px-8 md:px-10 py-3.5 md:py-4 font-bold uppercase tracking-wider text-[13px] transition-all hover:-translate-y-1 duration-300 rounded-md shadow-lg`}
                >
                  MUA NGAY
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation & Pagination */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 z-20">
        <button 
          onClick={scrollPrev} 
          className="w-10 h-10 flex items-center justify-center border-2 border-white text-white rounded-full hover:bg-white/20 backdrop-blur-sm transition-colors"
        >
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>

        <div className="flex items-center gap-4">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`rounded-full transition-all duration-300 ${
                index === selectedIndex ? "bg-white w-8 h-2.5" : "bg-white/50 hover:bg-white w-2.5 h-2.5"
              }`}
            />
          ))}
        </div>

        <button 
          onClick={scrollNext} 
          className="w-10 h-10 flex items-center justify-center border-2 border-white text-white rounded-full hover:bg-white/20 backdrop-blur-sm transition-colors"
        >
          <ChevronRight size={20} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}
