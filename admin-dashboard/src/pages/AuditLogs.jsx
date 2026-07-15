import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  History, 
  Search, 
  RotateCw, 
  FileJson,
  Activity,
  Server,
  Database,
  X
} from 'lucide-react';
import useSettingsStore from '../store/settingsStore';

export default function AuditLogs() {
  const { t, settings } = useSettingsStore();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/audit/logs');
      setLogs(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, serviceFilter, actionFilter]);

  const services = Array.from(new Set(logs.map(log => log.serviceName).filter(Boolean)));
  const actions = Array.from(new Set(logs.map(log => log.action).filter(Boolean)));

  const filteredLogs = (Array.isArray(logs) ? logs : []).filter(log => {
    const matchesSearch = !searchTerm || 
      log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.serviceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actionBy?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesService = !serviceFilter || log.serviceName === serviceFilter;
    const matchesAction = !actionFilter || log.action === actionFilter;
    return matchesSearch && matchesService && matchesAction;
  });

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE': return 'var(--success)';
      case 'UPDATE': return 'var(--accent)';
      case 'DELETE': return 'var(--danger)';
      case 'BULK_DELETE': return '#f87171';
      case 'BULK_STATUS': return '#60a5fa';
      default: return 'var(--text-secondary)';
    }
  };

  const closeDetailModal = () => setSelectedLog(null);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <History size={32} className="text-accent" />
            {t('nav.audit_logs')}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t('audit.subtitle')}</p>
        </div>
        <button onClick={fetchLogs} className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
          <RotateCw size={18} className={loading ? 'animate-spin' : ''} />
          {t('common.refresh')}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder={t('audit.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input"
            style={{ paddingLeft: '2.75rem', borderRadius: '0.75rem', width: '100%' }}
          />
        </div>

        <select 
          value={serviceFilter} 
          onChange={e => setServiceFilter(e.target.value)}
          style={{ height: 42, borderRadius: 8, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', padding: '0 1rem', fontSize: '0.875rem', outline: 'none', minWidth: '160px', cursor: 'pointer' }}
        >
          <option value="">{t('audit.filter.all_services')}</option>
          {services.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select 
          value={actionFilter} 
          onChange={e => setActionFilter(e.target.value)}
          style={{ height: 42, borderRadius: 8, background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', padding: '0 1rem', fontSize: '0.875rem', outline: 'none', minWidth: '140px', cursor: 'pointer' }}
        >
          <option value="">{t('audit.filter.all_actions')}</option>
          {actions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        <div style={{ display: 'flex', gap: '1.5rem', marginLeft: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <Server size={16} /> <span>{filteredLogs.length} / {logs.length} {t('audit.total_logs')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <Database size={16} color="#4ade80" /> <span>{t('audit.storage_type')}</span>
            </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.action')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.service')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.entity')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.user')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.time')}</th>
                <th style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>{t('audit.table.details')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div className="animate-spin" style={{ width: '2rem', height: '2rem', border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto' }}></div>
                  </td>
                </tr>
              ) : paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t('audit.no_results')}</td>
                </tr>
              ) : paginatedLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'var(--transition)' }} className="hover-highlight">
                  <td style={{ padding: '1.25rem' }}>
                    <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '1rem', 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        background: `${getActionColor(log.action)}20`, 
                        color: getActionColor(log.action),
                        border: `1px solid ${getActionColor(log.action)}40`
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Activity size={14} className="text-accent" />
                      {log.serviceName}
                    </div>
                  </td>
                  <td style={{ padding: '1.25rem' }}>
                    <div style={{fontWeight: 500}}>{log.entityName}</div>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>{t('common.id_prefix')}{log.entityId}</div>
                  </td>
                  <td style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #8b5cf6)', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        {log.actionBy?.charAt(0).toUpperCase()}
                      </div>
                      {log.actionBy}
                    </div>
                  </td>
                  <td style={{ padding: '1.25rem', fontSize: '0.875rem' }}>
                    {log.timestamp ? new Date(log.timestamp).toLocaleString(settings.language === 'Tiếng Việt' ? 'vi-VN' : 'en-US') : '—'}
                  </td>
                  <td style={{ padding: '1.25rem' }}>
                    <button 
                      onClick={() => setSelectedLog(log)}
                      className="btn" 
                      style={{ padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <FileJson size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredLogs.length > itemsPerPage && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderTop: '1px solid var(--glass-border)' }}>
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="btn"
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: 'rgba(255,255,255,0.05)', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.4 : 1 }}
            >
              {settings.language === 'Tiếng Việt' ? 'Trang trước' : 'Previous'}
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {t('audit.table.page')} {currentPage} / {totalPages}
            </span>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="btn"
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: 'rgba(255,255,255,0.05)', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.4 : 1 }}
            >
              {settings.language === 'Tiếng Việt' ? 'Trang sau' : 'Next'}
            </button>
          </div>
        )}
      </div>

      {/* JSON Details Modal */}
      {selectedLog && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }} 
          onClick={closeDetailModal}
        >
          <div 
            className="glass-card animate-fade-in" 
            style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', border: '1px solid rgba(0,242,255,0.2)', padding: '1.5rem', background: 'var(--glass-bg)', borderRadius: '12px' }} 
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', margin: 0 }}>
                <FileJson size={20} className="text-accent" />
                {t('audit.modal.title')}
              </h3>
              <button onClick={closeDetailModal} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}><X size={18} /></button>
            </div>
            
            <div style={{ overflowY: 'auto', flex: 1, background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: '1rem', fontSize: '0.85rem' }}>
              <pre style={{ margin: 0, fontFamily: 'monospace', color: '#a7f3d0', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                {JSON.stringify(selectedLog.details, null, 2) || '{}'}
              </pre>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button 
                onClick={closeDetailModal} 
                className="btn" 
                style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1.5rem', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
              >
                {settings.language === 'Tiếng Việt' ? 'Đóng' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
