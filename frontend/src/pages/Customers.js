import React, { useEffect, useState } from 'react';
import { getCustomers, createCustomer, deleteCustomer } from '../services/api';

function CustomerModal({ onClose, onSave }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!form.full_name || !form.email) {
      setError('Full name and email are required.');
      return;
    }
    setLoading(true);
    try {
      await createCustomer(form);
      onSave();
    } catch (e) {
      setError(e.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Add Customer</div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-control" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} placeholder="John Doe" />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-control" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="john@example.com" />
        </div>
        <div className="form-group">
          <label className="form-label">Phone (optional)</label>
          <input className="form-control" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 555 000 0000" />
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Adding...' : 'Add Customer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  const load = () => {
    setLoading(true);
    getCustomers().then(r => setCustomers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer "${name}"? This may affect their orders.`)) return;
    try {
      await deleteCustomer(id);
      setMessage('Customer deleted.');
      load();
    } catch (e) {
      setMessage('Error: ' + (e.response?.data?.detail || 'Failed to delete'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Customers</div>
          <div className="page-subtitle">{customers.length} registered customers</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Customer</button>
      </div>

      {message && (
        <div className={`alert ${message.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="loading"><div className="spinner"/>Loading customers...</div>
      ) : customers.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◎</div>
          <div className="empty-title">No customers yet</div>
          <p>Add your first customer to get started.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id}>
                  <td className="td-mono" style={{ color: 'var(--text-muted)' }}>#{c.id}</td>
                  <td style={{ fontWeight: 500 }}>{c.full_name}</td>
                  <td className="td-mono" style={{ fontSize: 13 }}>{c.email}</td>
                  <td style={{ color: 'var(--text-dim)' }}>{c.phone || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id, c.full_name)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <CustomerModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); setMessage('Customer added.'); load(); }}
        />
      )}
    </div>
  );
}
