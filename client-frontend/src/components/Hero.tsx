"use client"

import * as React from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"

export function Hero() {
  const { scrollY } = useScroll()
  const y1 = useTransform(scrollY, [0, 500], [0, 150])
  const opacity = useTransform(scrollY, [0, 300], [1, 0])
  const scale = useTransform(scrollY, [0, 300], [1, 0.95])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 bg-background">
      <motion.div 
        style={{ y: y1, opacity, scale }}
        className="relative z-10 text-center px-4 max-w-5xl mx-auto flex flex-col items-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-secondary border border-border mb-10"
        >
          <span className="w-2 h-2 rounded-full bg-[#548cfc] animate-pulse" />
          <span className="text-[#548cfc] text-xs font-bold uppercase tracking-widest">
            New Gaming Peripherals
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-[clamp(3rem,8vw,6rem)] font-black tracking-tighter text-foreground mb-6 leading-none uppercase"
        >
          Dominate The <br />
          <span className="text-[#548cfc]">Battlefield</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-lg md:text-xl text-foreground/50 max-w-2xl mx-auto mb-10 font-medium"
        >
          High-performance gaming mice, keyboards, and accessories. 
          Engineered for precision. Built for the elite.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4"
        >
          <Link href="/collections/shop-all-new" className="group flex items-center justify-center space-x-2 px-8 py-4 bg-[#548cfc] text-white font-bold text-sm tracking-widest uppercase rounded-[12px] transition-all hover:bg-black active:scale-95 w-full sm:w-auto shadow-lg shadow-[#548cfc]/20">
            <span>Shop Now</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link href="/brands" className="px-8 py-4 text-foreground font-bold text-sm uppercase tracking-widest rounded-[12px] border border-border bg-transparent hover:bg-secondary transition-colors w-full sm:w-auto">
            View Brands
          </Link>
        </motion.div>
      </motion.div>

      {/* Subtle bottom gradient to blend with the white ticker if needed */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </section>
  )
}
