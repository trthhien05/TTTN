import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { 
  LayoutDashboard, 
  PackageSearch, 
  Settings, 
  LogOut,
  Bell,
  Menu,
  X,
  User,
  Star,
  FolderTree,
  History,
  Ticket,
  ShoppingBag,
  Users,
  Warehouse,
  Globe,
  CreditCard,
  Headphones,
  Newspaper
} from 'lucide-react';
import useSettingsStore from '../store/settingsStore';

const Sidebar = ({ isOpen, toggle }) => {
  const location = useLocation();
  const { logout } = useAuthStore();
  const { t, settings } = useSettingsStore();

  
  const navItems = [
    { path: '/', label: t('nav.dashboard'), icon: <LayoutDashboard size={20} /> },
    { path: '/support-chat', label: 'Hỗ trợ trực tuyến', icon: <Headphones size={20} /> },
    { path: '/orders', label: t('nav.orders'), icon: <ShoppingBag size={20} /> },
    { path: '/payments', label: t('nav.payments') || 'Quản lý thanh toán', icon: <CreditCard size={20} /> },
    { path: '/customers', label: t('nav.customers'), icon: <Users size={20} /> },
    { path: '/inventory', label: t('nav.inventory'), icon: <Warehouse size={20} /> },
    { path: '/blogs', label: 'Quản lý Blogs', icon: <Newspaper size={20} /> },
    { path: '/banners', label: t('nav.banners'), icon: <Star size={20} /> },
    { path: '/products', label: t('nav.products'), icon: <PackageSearch size={20} /> },
    { path: '/categories', label: t('nav.categories'), icon: <FolderTree size={20} /> },
    { path: '/brands', label: t('nav.brands'), icon: <Star size={20} /> },
    { path: '/audit-logs', label: t('nav.audit_logs'), icon: <History size={20} /> },
    { path: '/vouchers', label: t('nav.vouchers'), icon: <Ticket size={20} /> },
    { path: '/recommendations', label: t('nav.reviews'), icon: <Star size={20} /> },
    { path: '/profile', label: t('nav.profile'), icon: <User size={20} /> },
    { path: '/settings', label: t('nav.settings'), icon: <Settings size={20} /> },
    { path: '/system-settings', label: t('nav.system_settings') || 'Cấu Hình Hệ Thống', icon: <Globe size={20} /> },

  ];

  return (
    <aside className={`glass-panel sidebar ${isOpen ? 'open' : ''}`} style={sidebarStyles(isOpen)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2rem 1.5rem', marginBottom: '1rem' }}>
        <h2 style={{ 
          fontSize: '1.5rem', 
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          color: 'var(--text-primary)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem',
          letterSpacing: '-0.02em'
        }}>
          <div style={{ 
            width: 12, 
            height: 32, 
            background: 'linear-gradient(to bottom, var(--accent), var(--accent-purple))', 
            borderRadius: 6,
            boxShadow: '0 0 15px rgba(0, 242, 255, 0.5)'
          }}></div>
          KYUBEE
        </h2>
        {/* Mobile close button */}
        <button className="mobile-close" onClick={toggle} style={{ display: 'none', background: 'transparent', border: 'none', color: 'white' }}>
          <X />
        </button>
      </div>

      <nav style={{ 
        padding: '0 1rem', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '0.5rem', 
        flex: 1,
        overflowY: 'auto',
        scrollbarWidth: 'none', /* Firefox */
        msOverflowStyle: 'none',  /* IE/Edge */
      }} className="sidebar-nav">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              style={{
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem',
                borderRadius: '12px', textDecoration: 'none',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(0, 242, 255, 0.05)' : 'transparent',
                border: isActive ? '1px solid rgba(0, 242, 255, 0.2)' : '1px solid transparent',
                boxShadow: isActive ? '0 0 20px rgba(0, 242, 255, 0.1)' : 'none',
                transition: 'var(--transition)',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0
              }}
            >
              {isActive && (
                <div style={{ 
                  position: 'absolute', left: 0, top: '20%', bottom: '20%', 
                  width: 3, background: 'var(--accent)', borderRadius: '0 4px 4px 0',
                  boxShadow: '0 0 10px var(--accent)'
                }}></div>
              )}
              <span style={{ 
                display: 'flex', 
                transition: 'transform 0.3s',
                transform: isActive ? 'scale(1.1)' : 'scale(1)'
              }}>{item.icon}</span>
              <span style={{ fontWeight: isActive ? 600 : 400, fontSize: '0.925rem' }}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '1.5rem 1rem', marginTop: 'auto', borderTop: '1px solid var(--glass-border)', background: 'rgba(10, 14, 23, 0.8)', backdropFilter: 'blur(10px)' }}>
        <button 
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '1rem', width: '100%',
            padding: '0.875rem 1rem', background: 'transparent',
            border: 'none', color: 'var(--text-secondary)', cursor: 'pointer',
            transition: 'var(--transition)', borderRadius: '8px'
          }}
          onMouseOver={(e) => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
          onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut size={20} />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </aside>
  );
};

const Header = ({ toggleSidebar }) => {
  const { admin } = useAuthStore();
  const { t, settings } = useSettingsStore();

  
  return (
    <header className="glass-panel" style={headerStyles}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flex: 1 }}>
        <button onClick={toggleSidebar} style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }} className="mobile-menu-btn">
          <Menu />
        </button>
        
        <div style={{ 
          position: 'relative', 
          width: '100%', 
          maxWidth: '400px',
          display: 'flex',
          alignItems: 'center'
        }}>
          <input 
            type="text" 
            placeholder={t('nav.search_placeholder')}
            style={{ 
              paddingLeft: '2.5rem',
              fontSize: '0.875rem',
              height: '42px',
              borderRadius: '10px'
            }} 
          />

          <div style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }}>
            <Menu size={16} style={{ opacity: 0.5 }} />
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>System Admin</span>
          <strong style={{ fontWeight: 600, fontSize: '0.9rem' }}>{admin?.username}</strong>
        </div>
        
        <div style={{ width: '1px', height: '24px', background: 'var(--glass-border)' }}></div>
        
        <button style={{ 
          background: 'rgba(255,255,255,0.03)', 
          border: '1px solid var(--glass-border)', 
          padding: '0.6rem', 
          borderRadius: '10px', 
          color: 'var(--text-primary)', 
          cursor: 'pointer', 
          position: 'relative',
          transition: 'var(--transition)'
        }} onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent)'} onMouseOut={e => e.currentTarget.style.borderColor = 'var(--glass-border)'}>
          <Bell size={18} />
          <span style={{ position: 'absolute', top: '25%', right: '25%', width: 6, height: 6, background: 'var(--accent)', borderRadius: '50%', boxShadow: '0 0 10px var(--accent)' }}></span>
        </button>
        
        <Link to="/profile" style={{ 
          width: 42, 
          height: 42, 
          borderRadius: '12px', 
          background: admin?.avatarUrl ? `url(${admin.avatarUrl})` : 'linear-gradient(135deg, var(--accent), var(--accent-purple))', 
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          border: '1px solid var(--glass-border)',
          display: 'block',
          transition: 'var(--transition)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}></Link>
      </div>
    </header>
  );
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', overflow: 'hidden' }}>
      <Sidebar isOpen={sidebarOpen} toggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <main style={mainStyles(sidebarOpen)}>
        <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div style={{ padding: '2rem', minHeight: 'calc(100vh - 80px)', overflow: 'visible' }}>
          <Outlet />
        </div>
      </main>
      
      {/* Mobile Styles embedded */}
      <style>{`
        .sidebar { transition: transform 0.3s ease, width 0.3s ease; }
        .mobile-menu-btn { display: none; }
        .sidebar-nav::-webkit-scrollbar { display: none; }
        @media (max-width: 768px) {
          .sidebar { position: fixed; z-index: 50; height: 100vh; transform: translateX(-100%); }
          .sidebar.open { transform: translateX(0); width: 260px !important; }
          .mobile-menu-btn { display: block !important; }
          .mobile-close { display: block !important; }
          main { margin-left: 0 !important; width: 100% !important; }
        }
      `}</style>
    </div>
  );
}

const sidebarStyles = (isOpen) => ({
  width: isOpen ? '260px' : '0px',
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  borderRight: '1px solid var(--glass-border)',
  background: 'rgba(10, 14, 23, 0.7)',
  overflow: 'hidden',
});

const headerStyles = {
  height: '80px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 2rem',
  borderBottom: '1px solid var(--glass-border)',
  borderRadius: 0,
};

const mainStyles = (isOpen) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  width: `calc(100% - ${isOpen ? '260px' : '0px'})`,
  transition: 'var(--transition)',
});
