"use client"

import React, { useState, useEffect, useRef } from "react"
import { Mail, Globe, ChevronDown } from "lucide-react"
import { FaFacebook, FaInstagram, FaYoutube, FaXTwitter, FaDiscord, FaTiktok } from "react-icons/fa6"
import { useSystemStore } from "@/store/systemStore"

const LANGUAGES = [
  { code: 'VI', label: 'Tiếng Việt' },
  { code: 'EN', label: 'English' }
];

const CURRENCIES = [
  { code: 'USD', label: '🇺🇸 United States (USD $)' },
  { code: 'VND', label: '🇻🇳 Vietnam (VND ₫)' }
];

  export function TopInfoBar() {
  const { getSetting, userLanguage, userCurrency, userCountryLabel, setUserLanguage, setUserCurrency } = useSystemStore()
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])
  
  const socialLinks = {
    facebook: getSetting('social.facebook', 'https://facebook.com'),
    instagram: getSetting('social.instagram', 'https://instagram.com'),
    youtube: getSetting('social.youtube', 'https://youtube.com'),
    twitter: getSetting('social.twitter', 'https://twitter.com'),
    tiktok: getSetting('social.tiktok', 'https://tiktok.com'),
    discord: getSetting('social.discord', 'https://discord.com')
  }

  const supportEmail = getSetting('store.support_email', 'support@kyubee.vn')
  
  // Use user's preference if available, else fallback to store default
  const activeCurrency = userCurrency || getSetting('store.default_currency', 'VND');
  const activeLanguage = userLanguage || getSetting('store.default_language', 'VI');
  
  // Get supported options (fallback to default if not set yet)
  const supportedCurrenciesStr = getSetting('store.supported_currencies', 'VND');
  const supportedLanguagesStr = getSetting('store.supported_languages', 'VI,EN');
  
  const supportedCurrencies = supportedCurrenciesStr.split(',').flatMap(code => 
    CURRENCIES.filter(c => c.code === code)
  );
  
  const supportedLanguages = supportedLanguagesStr.split(',').map(code => 
    LANGUAGES.find(l => l.code === code) || { code, label: code }
  );
  
  const currentLanguageLabel = LANGUAGES.find(l => l.code === activeLanguage)?.label || activeLanguage;
  const currentCurrencyLabel = userCountryLabel || CURRENCIES.find(c => c.code === activeCurrency)?.label || activeCurrency;

  return (
    <div className="bg-[#111] text-white/80 py-2.5 px-4 sm:px-6 lg:px-8 relative z-[60]">
      <div className="w-full max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
        {/* Left: Support & Social */}
        <div className="flex items-center gap-6">
          <a href={`mailto:${supportEmail}`} className="group flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-all duration-300 hover:scale-105">
            <Mail size={14} className="text-primary group-hover:scale-110 transition-transform duration-300" />
            {supportEmail}
          </a>
          <div className="h-3 w-[1px] bg-white/10 hidden sm:block"></div>
          <div className="flex items-center gap-4">
            <a href={socialLinks.facebook} target="_blank" rel="noreferrer"><FaFacebook size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
            <a href={socialLinks.twitter} target="_blank" rel="noreferrer"><FaXTwitter size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
            <a href={socialLinks.instagram} target="_blank" rel="noreferrer"><FaInstagram size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
            <a href={socialLinks.youtube} target="_blank" rel="noreferrer"><FaYoutube size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
            <a href={socialLinks.tiktok} target="_blank" rel="noreferrer"><FaTiktok size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
            <a href={socialLinks.discord} target="_blank" rel="noreferrer"><FaDiscord size={18} className="hover:text-white cursor-pointer transition-all duration-300 hover:scale-125 hover:-translate-y-0.5" /></a>
          </div>
        </div>

        {/* Right: Lang & Currency Interactive Dropdowns */}
        <div ref={dropdownRef} className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
             
             {/* Dropdown 1: Region / Currency */}
             <div className="relative cursor-pointer">
               <div 
                  className="flex items-center gap-1.5 hover:text-white transition-colors py-1"
                  onClick={() => setOpenDropdown(prev => prev === 'currency' ? null : 'currency')}
               >
                  <span>{currentCurrencyLabel}</span>
                  <ChevronDown size={10} className={`transition-transform duration-300 ${openDropdown === 'currency' ? 'rotate-180' : ''}`} />
               </div>
               
               {/* Currency Dropdown Menu */}
               <div className={`absolute right-0 top-full mt-1 w-52 bg-white border border-gray-100 rounded shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 z-50 ${openDropdown === 'currency' ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-2'}`}>
                  <div className="py-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {supportedCurrencies.map(currency => (
                      <div 
                        key={currency.label}
                        onClick={() => {
                          setUserCurrency(currency.code, currency.label);
                          setOpenDropdown(null);
                        }}
                        className={`px-5 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2 normal-case tracking-normal text-[12px] font-medium cursor-pointer ${currentCurrencyLabel === currency.label ? 'text-black' : 'text-gray-500 hover:text-black'}`}
                      >
                        {currency.label}
                      </div>
                    ))}
                  </div>
               </div>
             </div>
             
             <div className="h-3 w-[1px] bg-white/10"></div>
             
             {/* Dropdown 2: Language */}
             <div className="relative cursor-pointer">
               <div 
                  className="flex items-center gap-1.5 hover:text-white transition-colors py-1"
                  onClick={() => setOpenDropdown(prev => prev === 'language' ? null : 'language')}
               >
                  <span>{currentLanguageLabel}</span>
                  <ChevronDown size={10} className={`transition-transform duration-300 ${openDropdown === 'language' ? 'rotate-180' : ''}`} />
               </div>
               
               {/* Language Dropdown Menu */}
               <div className={`absolute right-0 top-full mt-1 w-36 bg-white border border-gray-100 rounded shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 z-50 ${openDropdown === 'language' ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-2'}`}>
                  <div className="py-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {supportedLanguages.map(lang => (
                      <div 
                        key={lang.code}
                        onClick={() => {
                          setUserLanguage(lang.code);
                          setOpenDropdown(null);
                        }}
                        className={`px-5 py-2 hover:bg-gray-50 transition-colors flex items-center gap-2 normal-case tracking-normal text-[12px] font-medium cursor-pointer ${activeLanguage === lang.code ? 'text-black' : 'text-gray-500 hover:text-black'}`}
                      >
                        {lang.label}
                      </div>
                    ))}
                  </div>
               </div>
             </div>
             
          </div>
        </div>
      </div>
    </div>
  )
}
