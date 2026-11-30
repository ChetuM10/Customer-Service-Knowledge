import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketAPI, resolutionAPI, feedbackAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function CustomerTicketsPage() {
  const navigate = useNavigate();
  const [activeCustomer] = useState(() => {
    try {
      const raw = localStorage.getItem('activeCustomer');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Raise Ticket Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'Medium',
    channel: 'Web',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // View Ticket & Resolution Modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketResolution, setTicketResolution] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [fbForm, setFbForm] = useState({ articleId: '', rating: 5, isHelpful: true, comments: '' });
  const [fbSent, setFbSent] = useState(false);
  const [fbSaving, setFbSaving] = useState(false);

  const fetchMyTickets = useCallback(async () => {
    if (!activeCustomer) return;
    setLoading(true);
    setError('');
    try {
      const res = await ticketAPI.getAll();
      const all = res.data?.supportRequests || [];
      setTickets(all.filter((t) => t.customer?.customerId === activeCustomer.customerId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your tickets.');
    } finally {
      setLoading(false);
    }
  }, [activeCustomer]);

  useEffect(() => {
    if (!activeCustomer) {
      navigate('/', { replace: true });
      return;
    }
    let ignore = false;
    const load = async () => {
      try {
        const res = await ticketAPI.getAll();
        if (ignore) return;
        const all = res.data?.supportRequests || [];
        setTickets(all.filter((t) => t.customer?.customerId === activeCustomer.customerId));
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || 'Failed to load your tickets.');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, [activeCustomer, navigate]);

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await ticketAPI.create({
        customerId: activeCustomer.customerId,
        ...formData,
      });
      setIsModalOpen(false);
      setFormData({ subject: '', description: '', priority: 'Medium', channel: 'Web' });
      await fetchMyTickets();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not submit ticket.');
    } finally {
      setSaving(false);
    }
  };

  const openDetailModal = async (ticket) => {
    setSelectedTicket(ticket);
    setTicketResolution(null);
    setFbSent(false);
    setDetailLoading(true);

    const firstArticle = ticket.resolution?.retrievedArticleIds?.[0] || '';
    setFbForm({ articleId: firstArticle, rating: 5, isHelpful: true, comments: '' });

    try {
      const resResult = await resolutionAPI.getByTicket(ticket.ticketId);
      setTicketResolution(resResult.data?.resolution || null);
    } catch {
      setTicketResolution(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCustomerFeedback = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !fbForm.articleId) return;
    setFbSaving(true);
    try {
      await feedbackAPI.create({
        articleId: fbForm.articleId,
        ticketId: selectedTicket.ticketId,
        rating: Number(fbForm.rating),
        isHelpful: fbForm.isHelpful,
        comments: fbForm.comments,
        submittedBy: 'Customer',
      });
      setFbSent(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setFbSaving(false);
    }
  };

  if (!activeCustomer) return null;

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase();
    return (
      String(t.ticketId).includes(q) ||
      t.subject?.toLowerCase().includes(q) ||
      t.status?.toLowerCase().includes(q)
    );
  });

  const openCount = tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length;

  const displayResolutionText =
    ticketResolution?.agentResponse ||
    ticketResolution?.generatedResolution ||
    selectedTicket?.resolution?.generatedResolution;

  const displaySteps =
    ticketResolution?.troubleshootingSteps ||
    selectedTicket?.resolution?.troubleshootingSteps ||
    [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <div className="card card-interactive">
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>My Total Tickets</div>
          <div style={{ fontSize: '28px', fontWeight: 700, marginTop: '6px' }}>{tickets.length}</div>
        </div>
        <div className="card card-interactive">
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Active / Open</div>
          <div style={{ fontSize: '28px', fontWeight: 700, marginTop: '6px', color: '#38bdf8' }}>{openCount}</div>
        </div>
        <div className="card card-interactive">
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Resolved</div>
          <div style={{ fontSize: '28px', fontWeight: 700, marginTop: '6px', color: '#22c55e' }}>{resolvedCount}</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', gap: '12px', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '380px' }}>
          <span
            className="material-symbols-outlined"
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', color: 'var(--text-muted)' }}
          >
            search
          </span>
          <input
            type="text"
            className="form-input"
            placeholder="Search your tickets by ID, subject, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
          Raise Support Ticket
        </button>
      </div>

      {/* Customer Tickets Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading your support tickets...
          </div>
        ) : error ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#ef4444' }}>
            <p style={{ marginBottom: '12px' }}>{error}</p>
            <button className="btn" onClick={fetchMyTickets}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            You have no tickets yet. Click <strong>Raise Support Ticket</strong> if you need help!
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Channel</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>View</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t._id}>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>#{t.ticketId}</td>
                    <td style={{ fontWeight: 500 }}>{t.subject}</td>
                    <td><StatusBadge label={t.priority} /></td>
                    <td><StatusBadge label={t.status} /></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{t.channel}</td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn" onClick={() => openDetailModal(t)} style={{ padding: '5px 10px' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--accent)' }}>visibility</span>
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Raise Ticket Modal */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Raise a Support Ticket</h2>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Submitting as #{activeCustomer.customerId} ({activeCustomer.fullName})
                </p>
              </div>
              <button className="btn" onClick={() => setIsModalOpen(false)} style={{ padding: '4px 8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>

            {formError && (
              <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', fontSize: '13px', marginBottom: '14px' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleRaiseTicket}>
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <input
                  className="form-input"
                  placeholder="Brief summary of your issue"
                  value={formData.subject}
                  onChange={(e) => setFormData((p) => ({ ...p, subject: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Explain what happened and any steps you already tried..."
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={formData.priority}
                    onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Channel</label>
                  <select
                    className="form-select"
                    value={formData.channel}
                    onChange={(e) => setFormData((p) => ({ ...p, channel: e.target.value }))}
                  >
                    <option value="Web">Web</option>
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Detail & Solution Modal */}
      {selectedTicket && (
        <div className="modal-backdrop" onClick={() => setSelectedTicket(null)}>
          <div className="modal-content" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Ticket #{selectedTicket.ticketId}</h2>
                <StatusBadge label={selectedTicket.status} />
              </div>
              <button className="btn" onClick={() => setSelectedTicket(null)} style={{ padding: '4px 8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>

            <div className="card" style={{ padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedTicket.subject}</div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.5 }}>
                {selectedTicket.description}
              </p>
            </div>

            <div className="card" style={{ padding: '14px', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Resolution / Agent Update</h3>
              {detailLoading ? (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Checking for solution...</p>
              ) : displayResolutionText ? (
                <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <p style={{ lineHeight: 1.5 }}>{displayResolutionText}</p>
                  {displaySteps.length > 0 && (
                    <ol style={{ paddingLeft: '18px', color: 'var(--text-secondary)' }}>
                      {displaySteps.map((s, idx) => (
                        <li key={idx} style={{ marginBottom: '3px' }}>{s}</li>
                      ))}
                    </ol>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Our support team is reviewing your ticket. Updates will appear here once an agent responds.
                </p>
              )}
            </div>

            {fbForm.articleId && (
              <div className="card" style={{ padding: '14px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
                  Was the suggested article ({fbForm.articleId}) helpful?
                </h3>
                {fbSent ? (
                  <p style={{ fontSize: '13px', color: '#22c55e' }}>Thank you! Your feedback has been recorded.</p>
                ) : (
                  <form onSubmit={handleCustomerFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 110px 1fr', gap: '8px' }}>
                      <select
                        className="form-select"
                        value={fbForm.rating}
                        onChange={(e) => setFbForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} ★</option>
                        ))}
                      </select>
                      <select
                        className="form-select"
                        value={String(fbForm.isHelpful)}
                        onChange={(e) => setFbForm((p) => ({ ...p, isHelpful: e.target.value === 'true' }))}
                      >
                        <option value="true">Helpful</option>
                        <option value="false">Not Helpful</option>
                      </select>
                      <input
                        className="form-input"
                        placeholder="Optional comment..."
                        value={fbForm.comments}
                        onChange={(e) => setFbForm((p) => ({ ...p, comments: e.target.value }))}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn btn-primary" disabled={fbSaving}>
                        {fbSaving ? 'Sending...' : 'Send Feedback'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
