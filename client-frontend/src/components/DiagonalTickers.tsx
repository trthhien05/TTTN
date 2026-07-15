"use client"

import React from "react"
import { motion } from "framer-motion"

export function DiagonalTickers() {
  const marqueeText1 = "SIGN UP AND GET 10% OFF YOUR FIRST ORDER. ";
  const marqueeText2 = "IGNITE YOUR GAMING JOURNEY, BUILD YOUR GAMING EMPIRE! ";

  return (
    <div className="relative h-20 overflow-visible flex flex-col items-center justify-center z-30">
      {/* Ticker 1 (Yellow Band - Slanted UP) */}
      <div className="absolute w-[150%] -left-[25%] -rotate-[3deg] bg-[#fcd34d] border-y border-black/5 py-3 shadow-lg translate-y-6">
        <div className="flex animate-[marquee_45s_linear_infinite] whitespace-nowrap">
          <span className="text-black font-bold text-lg tracking-wider px-4 uppercase">
            {marqueeText1.repeat(20)}
          </span>
        </div>
      </div>

      {/* Ticker 2 (Blue Band - Slanted DOWN) */}
      <div className="absolute w-[150%] -left-[25%] rotate-[3deg] bg-[#3b82f6] border-y border-white/5 py-3 shadow-lg -translate-y-6">
        <div className="flex animate-[marquee_45s_linear_infinite] whitespace-nowrap">
          <span className="text-white font-bold text-lg tracking-wider px-4 uppercase">
            {marqueeText2.repeat(20)}
          </span>
        </div>
      </div>
    </div>
  )
}
