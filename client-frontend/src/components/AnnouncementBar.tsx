"use client"

import React from "react"

export function AnnouncementBar() {
  const announcements = [
    "CHÀO MỪNG ĐẾN VỚI KYUBEE",
    "• MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC CHO ĐƠN TỪ 500K",
    "• BẢO HÀNH CHÍNH HÃNG 12 THÁNG",
    "• ƯU ĐÃI THÀNH VIÊN ĐẾN 20%",
    "• CLICK HERE TO JOIN OUR DISCORD SERVER",
  ]

  return (
    <div className="bg-black text-white overflow-hidden py-2 relative z-[50] h-[32px] flex items-center">
      <div className="animate-marquee whitespace-nowrap text-[10px] font-black tracking-[0.2em] uppercase flex items-center">
        {[...announcements, ...announcements, ...announcements].map((text, i) => (
          <span key={i} className="mx-12 flex items-center gap-2">
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}
