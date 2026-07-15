'use client';

import { useState } from 'react';
import { 
    User, 
    Lock, 
    Bell, 
    Eye, 
    Shield, 
    Smartphone, 
    LogOut,
    ChevronRight,
    Search
} from 'lucide-react';
import { logout } from '@/lib/api';
import { useTranslation } from '@/lib/i18n/useTranslation';

export default function SettingsPage() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('profile');

    const menuItems = [
        { id: 'profile', label: t('settings.tab_profile'), icon: User, desc: t('settings.tab_profile_desc') },
        { id: 'account', label: t('settings.tab_security'), icon: Lock, desc: t('settings.tab_security_desc') },
        { id: 'notifications', label: t('settings.tab_notifications'), icon: Bell, desc: t('settings.tab_notifications_desc') },
        { id: 'privacy', label: t('settings.tab_privacy'), icon: Eye, desc: t('settings.tab_privacy_desc') },
        { id: 'appearance', label: t('settings.tab_appearance'), icon: Shield, desc: t('settings.tab_appearance_desc') },
        { id: 'devices', label: t('settings.tab_devices'), icon: Smartphone, desc: t('settings.tab_devices_desc') },
    ];

    const handleLogout = async () => {
        try {
            await logout();
            window.location.href = '/';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row gap-12">
                    
                    {/* Sidebar */}
                    <aside className="w-full md:w-80 space-y-8">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight mb-2">{t('settings.title')}</h1>
                            <p className="text-zinc-500 text-sm">{t('settings.desc')}</p>
                        </div>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                            <input 
                                type="text" 
                                placeholder={t('settings.search_placeholder')} 
                                className="w-full bg-[#111]/50 border border-white/10 rounded-[12px] py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-white/20 transition-all"
                            />
                        </div>

                        <nav className="space-y-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`w-full flex items-center gap-4 p-4 rounded-[12px] transition-all duration-300 group ${
                                        activeTab === item.id 
                                        ? 'bg-white text-black font-semibold' 
                                        : 'text-zinc-400 hover:bg-[#111]/50 hover:text-white'
                                    }`}
                                >
                                    <item.icon size={20} className={activeTab === item.id ? 'text-black' : 'text-zinc-500 group-hover:text-white'} />
                                    <div className="text-left flex-1">
                                        <p className="text-sm">{item.label}</p>
                                    </div>
                                    <ChevronRight size={16} className={activeTab === item.id ? 'text-black/30' : 'text-zinc-700'} />
                                </button>
                            ))}
                        </nav>

                        <div className="pt-4 border-t border-white/10">
                            <button 
                                onClick={handleLogout}
                                className="w-full flex items-center gap-4 p-4 rounded-[12px] text-red-500 hover:bg-red-500/5 transition-all group"
                            >
                                <LogOut size={20} />
                                <span className="text-sm font-medium">{t('settings.logout')}</span>
                            </button>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1">
                        <div className="bg-[#111]/30 border border-white/5 rounded-[40px] p-8 md:p-12 backdrop-blur-3xl min-h-[600px]">
                            {activeTab === 'profile' && (
                                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-2">{t('settings.profile_header')}</h2>
                                        <p className="text-zinc-500 text-sm">{t('settings.profile_desc')}</p>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">{t('settings.display_name')}</label>
                                            <input 
                                                type="text" 
                                                placeholder={t('settings.display_name_placeholder')}
                                                className="w-full bg-black/40 border border-white/10 rounded-[12px] p-4 text-sm focus:outline-none focus:border-white/20 transition-all placeholder:text-zinc-700"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">{t('settings.bio')}</label>
                                            <textarea 
                                                rows={4}
                                                placeholder={t('settings.bio_placeholder')}
                                                className="w-full bg-black/40 border border-white/10 rounded-[12px] p-4 text-sm focus:outline-none focus:border-white/20 transition-all placeholder:text-zinc-700 resize-none"
                                            ></textarea>
                                        </div>

                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="flex-1 flex flex-col gap-2">
                                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">{t('settings.location')}</label>
                                                <input 
                                                    type="text" 
                                                    placeholder={t('settings.location_placeholder')}
                                                    className="w-full bg-black/40 border border-white/10 rounded-[12px] p-4 text-sm focus:outline-none focus:border-white/20 transition-all placeholder:text-zinc-700"
                                                />
                                            </div>
                                            <div className="flex-1 flex flex-col gap-2">
                                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest pl-1">{t('settings.website')}</label>
                                                <input 
                                                    type="url" 
                                                    placeholder={t('settings.website_placeholder')}
                                                    className="w-full bg-black/40 border border-white/10 rounded-[12px] p-4 text-sm focus:outline-none focus:border-white/20 transition-all placeholder:text-zinc-700"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/5 flex justify-end">
                                        <button className="px-8 py-4 bg-white text-black font-bold rounded-[12px] hover:bg-zinc-200 transition-all shadow-xl shadow-white/5 active:scale-95">
                                            {t('settings.save_btn')}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeTab !== 'profile' && (
                                <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in zoom-in-95 duration-500">
                                    <div className="p-6 bg-white/5 rounded-full border border-white/10">
                                        <Smartphone className="text-zinc-500" size={48} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-medium mb-2">{t('settings.module_under_dev')}</h3>
                                        <p className="text-zinc-500 max-w-xs mx-auto">{t('settings.module_under_dev_desc')}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
