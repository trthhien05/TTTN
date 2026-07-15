"use client"

import * as React from "react"
import Link from "next/link"
import { useSystemStore } from "@/store/systemStore"
import { FaFacebookF, FaInstagram, FaYoutube, FaTwitter, FaDiscord, FaTiktok, FaReddit, FaVk, FaPinterest, FaCcVisa, FaCcMastercard, FaCcPaypal, FaCcAmex, FaBitcoin } from "react-icons/fa"
import { ArrowRight } from "lucide-react"

export function Footer() {
  const { getSetting } = useSystemStore()
  const footerMassiveLogo = getSetting('site.footer_massive_logo', 'KYUBEE')

  const socialLinks = {
    facebook: getSetting('social.facebook', 'https://facebook.com'),
    instagram: getSetting('social.instagram', 'https://instagram.com'),
    youtube: getSetting('social.youtube', 'https://youtube.com'),
    twitter: getSetting('social.twitter', 'https://twitter.com'),
    tiktok: getSetting('social.tiktok', 'https://tiktok.com'),
    discord: getSetting('social.discord', 'https://discord.com')
  }

  const supportEmail = getSetting('store.support_email', 'support@kyubee.vn')
  const domain = supportEmail.split('@')[1] || 'kyubee.com';

  return (
    <footer className="relative pt-24 pb-0 bg-background overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 mb-32">

          {/* LEFT SECTION: Newsletter & Contact */}
          <div className="lg:col-span-4 space-y-10">
            <div className="space-y-6">
              <h4 className="text-sm font-black text-foreground uppercase tracking-widest">ĐĂNG KÝ NHẬN BẢN TIN</h4>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const email = (form.elements.namedItem('email') as HTMLInputElement).value;
                  const statusEl = document.getElementById('newsletter-status');

                  if (!email) return;

                  try {
                    if (statusEl) {
                      statusEl.textContent = "Đang xử lý...";
                      statusEl.className = "text-[10px] font-bold text-foreground/40 uppercase tracking-widest mt-2";
                    }

                    const res = await fetch('/api/accounts/newsletter/subscribe', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email })
                    });

                    const data = await res.json();

                    if (statusEl) {
                      statusEl.textContent = data.message;
                      statusEl.className = `text-[10px] font-bold uppercase tracking-widest mt-2 ${res.ok ? 'text-green-500' : 'text-red-500'}`;
                    }

                    if (res.ok) form.reset();
                  } catch (err) {
                    if (statusEl) {
                      statusEl.textContent = "Lỗi kết nối server!";
                      statusEl.className = "text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2";
                    }
                  }
                }}
                className="space-y-2"
              >
                <div className="flex bg-secondary border border-border rounded-full overflow-hidden focus-within:border-primary transition-all max-w-md">
                  <input
                    name="email"
                    type="email"
                    placeholder="Địa chỉ email"
                    required
                    className="bg-transparent border-none focus:ring-0 text-sm flex-1 px-6 py-4 text-foreground placeholder-foreground/40 focus:outline-none font-medium"
                  />
                  <button type="submit" className="px-6 py-4 text-foreground/40 hover:text-primary transition-colors">
                    <ArrowRight size={20} />
                  </button>
                </div>
                <p id="newsletter-status" className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest px-2"></p>
              </form>
            </div>

            <div className="flex flex-wrap gap-4">
              <a href={socialLinks.facebook} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaFacebookF size={16} /></a>
              <a href={socialLinks.twitter} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaTwitter size={16} /></a>
              <a href={socialLinks.instagram} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaInstagram size={16} /></a>
              <a href={socialLinks.youtube} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaYoutube size={16} /></a>
              <a href={socialLinks.tiktok} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaTiktok size={16} /></a>
              <a href={socialLinks.discord} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:bg-primary hover:text-white transition-all duration-300"><FaDiscord size={16} /></a>
            </div>

            <div className="space-y-6 pt-4">
              <div className="space-y-2">
                <h5 className="text-xs font-black uppercase tracking-widest text-foreground/80">HỖ TRỢ SAU BÁN HÀNG & KỸ THUẬT:</h5>
                <a href={`mailto:${supportEmail}`} className="text-sm font-bold text-foreground/50 hover:text-primary transition-colors border-b border-foreground/10 pb-1 inline-block">{supportEmail}</a>
              </div>
            </div>
          </div>


          </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-end pb-2 pt-2 gap-6">
          <div className="flex flex-col md:flex-row items-center gap-6 pb-1">
            <p className="text-[12px] text-foreground/60 font-medium tracking-wide">
              © Bản quyền thuộc về Thành Hiển
            </p>
          </div>

          <div className="flex flex-col items-end gap-5">
            {/* QR Code Section */}
            <div className="flex gap-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-[84px] h-[84px] bg-white p-1.5 rounded-[12px] border border-gray-200 shadow-sm flex items-center justify-center">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://tiktok.com/@kyubee" alt="QR UK" className="w-full h-full object-contain opacity-90 grayscale-0" />
                  </div>
                  <p className="text-[10px] font-semibold text-foreground uppercase tracking-tight">TIKTOK SHOP ANH</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-[84px] h-[84px] bg-white p-1.5 rounded-[12px] border border-gray-200 shadow-sm flex items-center justify-center">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://tiktok.com/@kyubee" alt="QR US" className="w-full h-full object-contain opacity-90 grayscale-0" />
                  </div>
                  <p className="text-[10px] font-semibold text-foreground uppercase tracking-tight">TIKTOK SHOP MỸ</p>
                </div>
            </div>

            {/* Payment Icons */}
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {[
                { name: 'paypal', src: 'https://cdn.simpleicons.org/paypal/00457C' },
                { name: 'visa', src: 'https://cdn.simpleicons.org/visa/1434CB' },
                { name: 'mastercard', src: 'https://cdn.simpleicons.org/mastercard/EB001B' },
                { name: 'jcb', src: 'https://cdn.simpleicons.org/jcb/000000' },
                { name: 'amex', src: 'https://cdn.simpleicons.org/americanexpress/227FBB' },
                { name: 'discover', src: 'https://cdn.simpleicons.org/discover/FF6000' },
                { name: 'klarna', src: 'https://cdn.simpleicons.org/klarna/FFB3C7' }
              ].map((icon) => (
                <div key={icon.name} className="bg-white border border-gray-200 rounded-[3px] w-[38px] h-[24px] flex items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden cursor-pointer">
                  <img src={icon.src} className="h-[14px] w-auto object-contain" alt={icon.name} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MASSIVE BACKGROUND TEXT */}
      <div className="w-full select-none pointer-events-none mt-2 pt-2 pb-16 overflow-hidden px-4 md:px-8">
        <div className="flex justify-between items-end w-full text-[16vw] md:text-[18vw] leading-[0.7] font-black text-foreground uppercase italic whitespace-nowrap">
          {footerMassiveLogo.split('').map((char, index) => (
            <span key={index} className="transform scale-y-[0.8] origin-bottom">{char}</span>
          ))}
        </div>
      </div>
    </footer>
  )
}
