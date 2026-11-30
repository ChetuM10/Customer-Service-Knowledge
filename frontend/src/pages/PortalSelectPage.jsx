import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI } from '../services/api';

const EMPTY_CUSTOMER = {
  fullName: '',
  email: '',
  phone: '',
  companyName: '',
  servicePlan: 'Basic',
};

export default function PortalSelectPage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick register mode for new customers
  const [isRegistering, setIsRegistering] = useState(false);
  const [newCustomer, setNewCustomer] = useState(EMPTY_CUSTOMER);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const res = await customerAPI.getAll();
        const list = res.data || [];
        setCustomers(list);
        if (list.length > 0) {
          const saved = localStorage.getItem('activeCustomer');
          const parsed = saved ? JSON.parse(saved) : null;
          const match = list.find((c) => c.customerId === parsed?.customerId);
          setSelectedId(String(match ? match.customerId : list[0].customerId));
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load customers. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    loadCustomers();
  }, []);

  const handleEnterCustomer = (e) => {
    e.preventDefault();
    const chosen = customers.find((c) => String(c.customerId) === selectedId);
    if (!chosen) return;
    localStorage.setItem('activeCustomer', JSON.stringify(chosen));
    navigate('/customer/tickets');
  };

  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await customerAPI.create(newCustomer);
      const created = res.data?.customer;
      localStorage.setItem('activeCustomer', JSON.stringify(created));
      navigate('/customer/tickets');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register customer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '24px' }}>
      {/* Top Bar */}
      <div style={{ maxWidth: '960px', width: '100%', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--accent)', fontSize: '28px' }}>
            support_agent
          </span>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>Resolution Hub</div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Customer Service Knowledge Platform</div>
          </div>
        </div>

        <button className="btn" onClick={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent)' }}>
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      {/* Main Portal Selection */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0' }}>
        <div style={{ maxWidth: '900px', width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Choose Your Workspace</h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              Select the Customer Portal to raise tickets &amp; browse help guides, or the Agent Workspace to manage operations.
            </p>
          </div>

          {error && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', fontSize: '13px', marginBottom: '20px', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
            {/* Card 1: Customer Portal */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--accent)', fontSize: '24px' }}>person</span>
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Customer Portal</h2>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>Self-service tickets &amp; help center</p>
                </div>
              </div>

              <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>Raise new support tickets &amp; track your ticket status</li>
                <li>View agent resolutions &amp; troubleshooting steps</li>
                <li>Browse published Help Center articles &amp; rate solutions</li>
              </ul>

              {!isRegistering ? (
                <form onSubmit={handleEnterCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Select Your Customer Account</label>
                    {loading ? (
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '8px 0' }}>Loading customers...</div>
                    ) : customers.length === 0 ? (
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '8px 0' }}>
                        No customers yet. Register a new account below.
                      </div>
                    ) : (
                      <select
                        className="form-select"
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                        required
                      >
                        {customers.map((c) => (
                          <option key={c._id} value={c.customerId}>
                            #{c.customerId} — {c.fullName} ({c.email})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={customers.length === 0}>
                      Enter Customer Portal
                    </button>
                    <button type="button" className="btn" onClick={() => setIsRegistering(true)}>
                      New?
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleRegisterCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    className="form-input"
                    placeholder="Full Name *"
                    value={newCustomer.fullName}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, fullName: e.target.value }))}
                    required
                  />
                  <input
                    className="form-input"
                    type="email"
                    placeholder="Email *"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                  <input
                    className="form-input"
                    placeholder="Phone *"
                    value={newCustomer.phone}
                    onChange={(e) => setNewCustomer((p) => ({ ...p, phone: e.target.value }))}
                    required
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={saving}>
                      {saving ? 'Creating...' : 'Create & Enter'}
                    </button>
                    <button type="button" className="btn" onClick={() => setIsRegistering(false)}>
                      Back
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Card 2: Agent Workspace */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-symbols-outlined" style={{ color: '#38bdf8', fontSize: '24px' }}>admin_panel_settings</span>
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Agent Workspace</h2>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>Full operations &amp; knowledge management</p>
                </div>
              </div>

              <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>View all customer tickets, ML classification &amp; confidence scores</li>
                <li>Generate AI solutions, track resolutions &amp; manage knowledge gaps</li>
                <li>Manage customers, publish versioned articles, analytics &amp; audit logs</li>
              </ul>

              <button
                className="btn btn-primary"
                onClick={() => navigate('/agent/analytics')}
                style={{ justifyContent: 'center', marginTop: '12px', backgroundColor: '#38bdf8', borderColor: '#38bdf8' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>login</span>
                Enter Agent Workspace
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
