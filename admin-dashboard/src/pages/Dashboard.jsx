import React, { useState, useEffect } from 'react';
import { ShoppingCart, DollarSign, AlertTriangle, Package, TrendingUp, Loader2 as Spinner, Warehouse, Calendar, CheckSquare, RefreshCw } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../utils/api';
import useSettingsStore from '../store/settingsStore';

const StatCard = ({ title, value, subtitle, icon, color }) => (
  <div className="glass-card animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:'0.75rem', position:'relative', overflow:'hidden' }}>
    <div style={{ position:'absolute', top:0, right:0, width:'60px', height:'60px', background:`radial-gradient(circle at top right, rgba(${color}, 0.12), transparent 70%)` }}></div>
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
      <div style={{ background:`rgba(${color}, 0.08)`, border:`1px solid rgba(${color}, 0.15)`, padding:'0.6rem', borderRadius:'10px', color:`rgb(${color})` }}>{icon}</div>
      {subtitle && <div style={{ fontSize:'0.75rem', padding:'0.25rem 0.5rem', background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)', borderRadius:'6px' }}>{subtitle}</div>}
    </div>
    <div>
      <div style={{ color:'var(--text-secondary)', fontSize:'0.8rem', fontWeight:500, marginBottom:'0.25rem' }}>{title}</div>
      <div style={{ fontSize:'1.875rem', fontWeight:800, color:'var(--text-primary)', fontFamily:'var(--font-heading)' }}>{value}</div>
    </div>
  </div>
);

const Dashboard = () => {
  const { t, settings } = useSettingsStore();

  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30); // Dynamic Date Range: 7, 30, 90, 365
  const [revenueData, setRevenueData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [inventoryStats, setInventoryStats] = useState({ totalInventoryValue: 0, lowStockProductCount: 0 });
  const [totalOrders, setTotalOrders] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [orderCounts, setOrderCounts] = useState({});

  const fetchStats = async () => {
    try {
      const [topRes, inventoryRes, ordersRes, lowStockRes, countsRes] = await Promise.allSettled([
        api.get('/api/shop/admin/orders/stats/top-products?limit=8'),
        api.get('/api/catalog/admin/inventory/stats/value'),
        api.get('/api/shop/admin/orders?page=0&size=1'),
        api.get('/api/catalog/admin/inventory/low-stock'),
        api.get('/api/shop/admin/orders/counts')
      ]);

      if (topRes.status === 'fulfilled') setTopProducts(Array.isArray(topRes.value.data) ? topRes.value.data : []);
      if (inventoryRes.status === 'fulfilled') setInventoryStats(inventoryRes.value.data || {});
      if (ordersRes.status === 'fulfilled') setTotalOrders(ordersRes.value.data?.totalElements || 0);
      if (lowStockRes.status === 'fulfilled') setLowStockProducts(Array.isArray(lowStockRes.value.data) ? lowStockRes.value.data : []);
      if (countsRes.status === 'fulfilled') setOrderCounts(countsRes.value.data || {});
    } catch (err) {
      console.error('Failed to fetch general dashboard stats', err);
    }
  };

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const revenueRes = await api.get(`/api/shop/admin/orders/stats/revenue?days=${range}`);
      const rawData = Array.isArray(revenueRes.data) ? revenueRes.data : [];
      const dataMap = new Map();
      rawData.forEach(item => {
        if (item.date) {
          const dateStr = item.date.includes('T') ? item.date.split('T')[0] : item.date;
          dataMap.set(dateStr.trim(), Number(item.revenue) || 0);
        }
      });

      // Generate last N days ending today with 0 padded values
      const paddedData = [];
      for (let i = range - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const key = `${year}-${month}-${day}`;
        const name = `${day}/${month}`;
        const revenue = dataMap.get(key) || 0;
        paddedData.push({ name, revenue });
      }
      setRevenueData(paddedData);
    } catch (err) {
      console.error('Failed to fetch revenue data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchRevenue();
  }, [range]);

  const totalRevenue = revenueData.reduce((acc, curr) => acc + curr.revenue, 0);
  const maxSold = topProducts.length > 0 ? Math.max(...topProducts.map(p => Number(p.totalSold) || 0)) : 1;

  // Order Status translation helper
  const translateStatus = (status) => {
    switch (status) {
      case 'PENDING': return 'Chờ xử lý';
      case 'PAYMENT_EXPECTED': return 'Chờ thanh toán';
      case 'PAID': return 'Đã thanh toán';
      case 'PROCESSING': return 'Đang xử lý';
      case 'SHIPPING': return 'Đang giao hàng';
      case 'DELIVERED': return 'Đã giao hàng';
      case 'CANCELLED': return 'Đã hủy';
      case 'REFUNDED': return 'Đã hoàn tiền';
      default: return status;
    }
  };

  // Pie chart config for Order Distribution
  const PIE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#ec4899', '#6b7280'];
  const pieData = Object.entries(orderCounts)
    .filter(([key, val]) => key !== 'ALL' && val > 0)
    .map(([key, val]) => ({ name: translateStatus(key), value: Number(val) }));

  if (loading && revenueData.length === 0) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh' }}>
        <Spinner className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:'1.5rem', paddingBottom:'2rem' }}>
      
      {/* Top Header & Range Filter */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontSize:'2.25rem', fontWeight:800, marginBottom:'0.25rem', letterSpacing:'-0.02em' }}>
            <span style={{ color:'var(--accent)' }}>{t('dashboard.welcome').split(' ')[0]}</span> {t('dashboard.welcome').split(' ').slice(1).join(' ')}
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.95rem' }}>{t('dashboard.subtitle')}</p>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          {/* Dynamic Range Selector */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)', padding:'0.4rem 0.8rem', borderRadius:'10px' }}>
            <Calendar size={15} color="var(--accent)" />
            <select 
              value={range} 
              onChange={(e) => setRange(Number(e.target.value))}
              style={{ background:'transparent', border:'none', color:'var(--text-primary)', outline:'none', fontSize:'0.85rem', fontWeight:600, cursor:'pointer' }}
            >
              <option value={7} style={{ background:'var(--bg-primary)' }}>7 ngày qua</option>
              <option value={30} style={{ background:'var(--bg-primary)' }}>30 ngày qua</option>
              <option value={90} style={{ background:'var(--bg-primary)' }}>90 ngày qua</option>
              <option value={365} style={{ background:'var(--bg-primary)' }}>1 năm qua</option>
            </select>
          </div>

          <div style={{ textAlign:'right', borderLeft:'1px solid var(--glass-border)', paddingLeft:'1rem' }}>
            <div style={{ fontSize:'0.7rem', color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Server Status</div>
            <div style={{ display:'flex', alignItems:'center', gap:'0.4rem', justifyContent:'flex-end' }}>
              <span style={{ width:7, height:7, background:'var(--success)', borderRadius:'50%', boxShadow:'0 0 10px var(--success)' }}></span>
              <span style={{ fontWeight:600, fontSize:'0.8rem' }}>Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'1.5rem' }}>
        <StatCard 
          title={t('dashboard.stats.revenue')} 
          value={`${(totalRevenue/1000000).toFixed(1)}M đ`} 
          subtitle={`${range} ngày qua`} 
          icon={<DollarSign size={20}/>} 
          color="0, 242, 255"
        />
        <StatCard 
          title={t('dashboard.stats.orders')} 
          value={totalOrders.toLocaleString()} 
          subtitle={t('dashboard.stats.cumulative')} 
          icon={<ShoppingCart size={20}/>} 
          color="234, 179, 8"
        />
        <StatCard 
          title={t('dashboard.stats.inventory_value')} 
          value={`${(Number(inventoryStats.totalInventoryValue||0)/1000000).toFixed(1)}M đ`} 
          subtitle={t('dashboard.stats.current')} 
          icon={<Warehouse size={20}/>} 
          color="139, 92, 246"
        />
        <StatCard 
          title={t('dashboard.stats.low_stock')} 
          value={inventoryStats.lowStockProductCount || 0} 
          subtitle={t('dashboard.stats.below_threshold')} 
          icon={<AlertTriangle size={20}/>} 
          color="239, 68, 68"
        />
      </div>

      {/* Primary Charts Row */}
      <div style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:'1.5rem', flexWrap:'wrap' }}>
        
        {/* Revenue Area Chart */}
        <div className="glass-card" style={{ display:'flex', flexDirection:'column' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:700, display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <TrendingUp size={18} color="#00F2FF"/> Doanh thu theo thời gian
            </h3>
            <span style={{ padding:'0.25rem 0.75rem', background:'rgba(0,242,255,0.1)', color:'#00F2FF', borderRadius:'99px', fontSize:'0.725rem', fontWeight:700 }}>LIVE</span>
          </div>

          <div style={{ flex: 1, height: '280px', minHeight: '280px', position: 'relative' }}>
            {revenueData.length === 0 ? (
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'var(--text-secondary)', fontSize:'0.875rem' }}>{t('dashboard.no_revenue_data')}</div>
            ) : (
              <ResponsiveContainer width="99%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F2FF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00F2FF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)"/>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill:'var(--text-secondary)', fontSize:11 }}/>
                  <YAxis axisLine={false} tickLine={false} tick={{ fill:'var(--text-secondary)', fontSize:11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`}/>
                  <Tooltip contentStyle={{ background:'#0A0A0B', border:'1px solid var(--glass-border)', borderRadius:'12px' }} itemStyle={{ color:'#00F2FF' }} formatter={v => [`${Number(v).toLocaleString('vi-VN')}đ`, t('dashboard.stats.revenue')]}/>
                  <Area type="monotone" dataKey="revenue" stroke="#00F2FF" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)"/>
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="glass-card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Package size={18} color="#8b5cf6"/> {t('dashboard.top_products')}
          </h3>
          {topProducts.length === 0 ? (
            <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-secondary)', fontSize:'0.875rem' }}>{t('common.no_results')}</div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', flex:1, overflowY:'auto' }}>
              {topProducts.map((p, i) => {
                const pct = Math.round((Number(p.totalSold) / maxSold) * 100);
                const colors = ['#00F2FF','#8b5cf6','#10b981','#f59e0b','#ef4444','#3b82f6','#f97316','#06b6d4'];
                return (
                  <div key={p.productId}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.25rem' }}>
                      <span style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-primary)', maxWidth:'72%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {i+1}. {p.productName}
                      </span>
                      <span style={{ fontSize:'0.8rem', fontWeight:700, color:colors[i%colors.length] }}>{Number(p.totalSold).toLocaleString()} chiếc</span>
                    </div>
                    <div style={{ height:6, background:'rgba(255,255,255,0.05)', borderRadius:99, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:`linear-gradient(90deg, ${colors[i%colors.length]}, ${colors[(i+1)%colors.length]})`, borderRadius:99 }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upgrades: Low Stock & Order Distribution Row */}
      <div style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:'1.5rem', flexWrap:'wrap' }}>
        
        {/* Quick Low Stock Restock Panel */}
        <div className="glass-card" style={{ display:'flex', flexDirection:'column', minHeight:'320px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:700, display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <AlertTriangle size={18} color="var(--error)"/> Cảnh báo tồn kho nhanh
            </h3>
            <a 
              href="/inventory" 
              className="hover-highlight" 
              style={{ fontSize:'0.8rem', color:'var(--accent)', fontWeight:600, textDecoration:'none', display:'flex', alignItems:'center', gap:'0.25rem' }}
            >
              <RefreshCw size={12} /> Nhập hàng
            </a>
          </div>

          <div style={{ flex:1, overflowY:'auto' }}>
            {lowStockProducts.length === 0 ? (
              <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'var(--text-secondary)', gap:'0.5rem' }}>
                <CheckSquare size={32} color="var(--success)" />
                <span style={{ fontSize:'0.85rem' }}>{t('dashboard.low_stock_empty')}</span>
              </div>
            ) : (
              <table style={{ width:'100%', borderCollapse:'collapse', textAlign:'left' }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid var(--glass-border)' }}>
                    <th style={{ padding:'0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600 }}>Sản phẩm</th>
                    <th style={{ padding:'0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600 }}>Mã SKU</th>
                    <th style={{ padding:'0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textAlign:'center' }}>Tồn kho</th>
                    <th style={{ padding:'0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textAlign:'center' }}>Ngưỡng</th>
                    <th style={{ padding:'0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontWeight:600, textAlign:'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.slice(0, 5).map((p) => (
                    <tr key={p.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding:'0.6rem 0.5rem', fontSize:'0.8rem', color:'var(--text-primary)', fontWeight:600, maxWidth:'160px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {p.productName}
                      </td>
                      <td style={{ padding:'0.6rem 0.5rem', fontSize:'0.75rem', color:'var(--text-secondary)', fontFamily:'monospace' }}>
                        {p.sku}
                      </td>
                      <td style={{ padding:'0.6rem 0.5rem', fontSize:'0.8rem', color:'var(--error)', fontWeight:700, textAlign:'center' }}>
                        {p.stockLevel}
                      </td>
                      <td style={{ padding:'0.6rem 0.5rem', fontSize:'0.8rem', color:'var(--text-secondary)', textAlign:'center' }}>
                        {p.minStockThreshold}
                      </td>
                      <td style={{ padding:'0.6rem 0.5rem', textAlign:'right' }}>
                        <a 
                          href="/inventory" 
                          style={{ fontSize:'0.75rem', color:'var(--accent)', fontWeight:700, textDecoration:'none', border:'1px solid var(--accent)', padding:'0.2rem 0.5rem', borderRadius:'6px', background:'rgba(0,242,255,0.03)' }}
                        >
                          Nhập hàng
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="glass-card" style={{ display:'flex', flexDirection:'column', minHeight:'320px' }}>
          <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <ShoppingCart size={18} color="var(--warning)"/> Trạng thái đơn hàng
          </h3>
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', minHeight:'200px', position:'relative' }}>
            {pieData.length === 0 ? (
              <div style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>Chưa có dữ liệu đơn hàng</div>
            ) : (
              <ResponsiveContainer width="99%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background:'#0A0A0B', border:'1px solid var(--glass-border)', borderRadius:'12px' }}
                    itemStyle={{ fontSize:'0.8rem' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    wrapperStyle={{ fontSize:'0.75rem', color:'var(--text-secondary)', paddingTop:'1rem' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
