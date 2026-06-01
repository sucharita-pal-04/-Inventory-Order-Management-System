import React, { useEffect, useState } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api';

function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product || { name: '', sku: '', price: '', quantity: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!form.name || !form.sku || form.price === '' || form.quantity === '') {
      setError('Name, SKU, price and quantity are required.');
      return;
    }
    const payload = { ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
    setLoading(true);
    try {
      if (product) {
        await updateProduct(product.id, payload);
      } else {
        await createProduct(payload);
      }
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
        <div className="modal-title">{product ? 'Edit Product' : 'Add Product'}</div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Wireless Mouse" />
          </div>
          <div className="form-group">
            <label className="form-label">SKU / Code</label>
            <input className="form-control" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} placeholder="e.g. WM-001" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Price ($)</label>
            <input className="form-control" type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="0.00" />
          </div>
          <div className="form-group">
            <label className="form-label">Quantity in Stock</label>
            <input className="form-control" type="number" min="0" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="0" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Description (optional)</label>
          <input className="form-control" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief description..." />
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : product ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [message, setMessage] = useState('');

  const load = () => {
    setLoading(true);
    getProducts().then(r => setProducts(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await deleteProduct(id);
      setMessage('Product deleted.');
      load();
    } catch (e) {
      setMessage('Error: ' + (e.response?.data?.detail || 'Failed to delete'));
    }
  };

  const handleSave = () => {
    setShowModal(false);
    setEditProduct(null);
    setMessage('Product saved successfully.');
    load();
  };

  const stockBadge = (qty) => {
    if (qty === 0) return <span className="badge badge-red">Out of Stock</span>;
    if (qty <= 10) return <span className="badge badge-orange">{qty} Low</span>;
    return <span className="badge badge-green">{qty}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Products</div>
          <div className="page-subtitle">{products.length} total products</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditProduct(null); setShowModal(true); }}>
          + Add Product
        </button>
      </div>

      {message && (
        <div className={`alert ${message.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="loading"><div className="spinner"/>Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◈</div>
          <div className="empty-title">No products yet</div>
          <p>Add your first product to get started.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td className="td-mono" style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td className="td-mono">{p.sku}</td>
                  <td className="td-mono">${p.price.toFixed(2)}</td>
                  <td>{stockBadge(p.quantity)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setEditProduct(p); setShowModal(true); }}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <ProductModal
          product={editProduct}
          onClose={() => { setShowModal(false); setEditProduct(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
