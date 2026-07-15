"use client"

import React from "react"
import { motion } from "framer-motion"
import { useTranslation } from "@/lib/i18n/useTranslation"

export function TopBar() {
  const { t } = useTranslation()
  const announcements = [
    t('topbar.announcement_1'),
    t('topbar.announcement_2'),
    t('topbar.announcement_3'),
    t('topbar.announcement_4'),
  ]

  return (
    <div className="bg-[#548cfc] text-white overflow-hidden py-1.5 relative z-[60]">
      <div className="animate-marquee whitespace-nowrap text-[11px] font-black tracking-widest uppercase flex">
        {/* Double array to create seamless loop */}
        {[...announcements, ...announcements, ...announcements, ...announcements].map((text, i) => (
          <span key={i} className="mx-6">
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}
