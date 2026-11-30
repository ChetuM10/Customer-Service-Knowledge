import { useState, useEffect } from 'react';
import { articleAPI, categoryAPI, feedbackAPI } from '../services/api';

export default function CustomerHelpPage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');

  // Reader Modal + Feedback
  const [activeArticle, setActiveArticle] = useState(null);
  const [fbForm, setFbForm] = useState({ rating: 5, isHelpful: true, comments: '' });
  const [fbSaving, setFbSaving] = useState(false);
  const [fbSent, setFbSent] = useState(false);

  const fetchHelp = async () => {
    setLoading(true);
    setError('');
    try {
      const [artRes, catRes] = await Promise.all([
        articleAPI.getAll(),
        categoryAPI.getAll(),
      ]);
      const published = (artRes.data?.articles || []).filter((a) => a.status === 'Published');
      const activeCats = (catRes.data?.categories || []).filter((c) => c.isActive);
      setArticles(published);
      setCategories(activeCats);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load Help Center articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const [artRes, catRes] = await Promise.all([
          articleAPI.getAll(),
          categoryAPI.getAll(),
        ]);
        if (ignore) return;
        setArticles((artRes.data?.articles || []).filter((a) => a.status === 'Published'));
        setCategories((catRes.data?.categories || []).filter((c) => c.isActive));
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || 'Failed to load Help Center articles.');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const openArticle = (article) => {
    setActiveArticle(article);
    setFbForm({ rating: 5, isHelpful: true, comments: '' });
    setFbSent(false);
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!activeArticle) return;
    setFbSaving(true);
    try {
      await feedbackAPI.create({
        articleId: activeArticle.articleId,
        rating: Number(fbForm.rating),
        isHelpful: fbForm.isHelpful,
        comments: fbForm.comments,
        submittedBy: 'Customer',
      });
      setFbSent(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not submit feedback.');
    } finally {
      setFbSaving(false);
    }
  };

  const filtered = articles.filter((a) => {
    const matchesCat = selectedCat === 'All' || a.category?.categoryName === selectedCat;
    const q = search.toLowerCase();
    const matchesSearch =
      a.title?.toLowerCase().includes(q) ||
      a.problemDescription?.toLowerCase().includes(q) ||
      a.applicableProduct?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Search + Category Pills */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ position: 'relative', maxWidth: '460px' }}>
          <span
            className="material-symbols-outlined"
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', color: 'var(--text-muted)' }}
          >
            search
          </span>
          <input
            type="text"
            className="form-input"
            placeholder="Search published troubleshooting guides..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${selectedCat === 'All' ? 'btn-primary' : ''}`}
            onClick={() => setSelectedCat('All')}
          >
            All ({articles.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              className={`btn ${selectedCat === cat.categoryName ? 'btn-primary' : ''}`}
              onClick={() => setSelectedCat(cat.categoryName)}
            >
              {cat.categoryName}
            </button>
          ))}
        </div>
      </div>

      {/* Published Articles Grid */}
      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Loading Help Center...
        </div>
      ) : error ? (
        <div className="card" style={{ padding: '32px', textAlign: 'center', color: '#ef4444' }}>
          <p style={{ marginBottom: '12px' }}>{error}</p>
          <button className="btn" onClick={fetchHelp}>Retry</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No published articles match your search.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '16px' }}>
          {filtered.map((art) => (
            <div
              key={art._id}
              className="card card-interactive"
              onClick={() => openArticle(art)}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  {art.category?.categoryName || 'General'}
                </span>
                {art.applicableProduct && (
                  <span style={{ color: 'var(--text-muted)' }}>{art.applicableProduct}</span>
                )}
              </div>
              <h3 style={{ fontSize: '15.5px', fontWeight: 600 }}>{art.title}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {art.problemDescription}
              </p>
              <div style={{ marginTop: 'auto', fontSize: '12.5px', color: 'var(--accent)', fontWeight: 600 }}>
                Read Solution →
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div className="modal-backdrop" onClick={() => setActiveArticle(null)}>
          <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 600 }}>
                  {activeArticle.category?.categoryName} • {activeArticle.articleId}
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, marginTop: '2px' }}>{activeArticle.title}</h2>
              </div>
              <button className="btn" onClick={() => setActiveArticle(null)} style={{ padding: '4px 8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>

            <div className="card" style={{ padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>Problem</div>
              <p style={{ fontSize: '13.5px', lineHeight: 1.5 }}>{activeArticle.problemDescription}</p>
            </div>

            <div className="card" style={{ padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>Troubleshooting Steps</div>
              <ol style={{ paddingLeft: '18px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                {(activeArticle.troubleshootingSteps || []).map((step, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="card" style={{ padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#22c55e', marginBottom: '4px' }}>Solution</div>
              <p style={{ fontSize: '13.5px', lineHeight: 1.5 }}>{activeArticle.solution}</p>
            </div>

            <div className="card" style={{ padding: '14px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Was this article helpful?</h3>
              {fbSent ? (
                <p style={{ fontSize: '13px', color: '#22c55e' }}>Thanks for your feedback!</p>
              ) : (
                <form onSubmit={handleSubmitFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                      <option value="true">Yes</option>
                      <option value="false">No</option>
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
                      {fbSaving ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
