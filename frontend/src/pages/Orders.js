import React, { useEffect, useState } from 'react';
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from '../services/api';

function OrderModal({ onClose, onSave }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()]).then(([c, p]) => {
      setCustomers(c.data);
      setProducts(p.data);
    });
  }, []);

  const addItem = () => setItems([...items, { product_id: '', quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: val };
    setItems(updated);
  };

  const calcTotal = () => {
    return items.reduce((sum, item) => {
      const prod = products.find(p => p.id === parseInt(item.product_id));
      return sum + (prod ? prod.price * parseInt(item.quantity || 0) : 0);
    }, 0);
  };

  const handleSubmit = async () => {
    setError('');
    if (!customerId) { setError('Please select a customer.'); return; }
    if (items.some(i => !i.product_id || !i.quantity)) { setError('Please fill all item fields.'); return; }

    const payload = {
      customer_id: parseInt(customerId),
      items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) }))
    };
    setLoading(true);
    try {
      await createOrder(payload);
      onSave();
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Create Order</div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Customer</label>
          <select className="form-control" value={customerId} onChange={e => setCustomerId(e.target.value)}>
            <option value="">Select a customer...</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
          </select>
        </div>

        <div className="form-label" style={{ marginBottom: 10 }}>Order Items</div>
        {items.map((item, i) => (
          <div key={i} className="order-item-row">
            <div>
              <select className="form-control" value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                <option value="">Select product...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} — ${p.price.toFixed(2)} (stock: {p.quantity})</option>)}
              </select>
            </div>
            <div style={{ width: 80 }}>
              <input className="form-control" type="number" min="1" value={item.quantity}
                onChange={e => updateItem(i, 'quantity', e.target.value)} placeholder="Qty" />
            </div>
            {items.length > 1 && (
              <button className="btn btn-danger btn-sm" onClick={() => removeItem(i)}>✕</button>
            )}
          </div>
        ))}
        <button className="btn btn-ghost btn-sm" onClick={addItem} style={{ marginBottom: 16 }}>+ Add Item</button>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-dim)', marginBottom: 4 }}>
          Estimated Total: <strong style={{ color: 'var(--accent)' }}>${calcTotal().toFixed(2)}</strong>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderDetail({ orderId, onClose }) {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getOrder(orderId).then(r => setOrder(r.data));
  }, [orderId]);

  if (!order) return (
    <div className="modal-overlay">
      <div className="modal"><div className="loading"><div className="spinner"/>Loading...</div></div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Order #{order.id}</div>
        <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          {new Date(order.created_at).toLocaleString()}
        </div>

        <div style={{ marginBottom: 16 }}>
          <div className="form-label">Customer</div>
          <div style={{ fontWeight: 500 }}>{order.customer?.full_name}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{order.customer?.email}</div>
        </div>

        <div className="form-label" style={{ marginBottom: 8 }}>Items</div>
        <div className="table-wrapper" style={{ borderRadius: 8, marginBottom: 16 }}>
          <table>
            <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              {order.items.map(item => (
                <tr key={item.id}>
                  <td>{item.product?.name || `Product #${item.product_id}`}</td>
                  <td>{item.quantity}</td>
                  <td className="td-mono">${item.unit_price.toFixed(2)}</td>
                  <td className="td-mono">${(item.quantity * item.unit_price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>
          Total: ${order.total_amount.toFixed(2)}
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [message, setMessage] = useState('');

  const load = () => {
    setLoading(true);
    getOrders().then(r => setOrders(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm(`Cancel order #${id}? Stock will be restored.`)) return;
    try {
      await deleteOrder(id);
      setMessage('Order cancelled and stock restored.');
      load();
    } catch (e) {
      setMessage('Error: ' + (e.response?.data?.detail || 'Failed'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Orders</div>
          <div className="page-subtitle">{orders.length} total orders</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Order</button>
      </div>

      {message && (
        <div className={`alert ${message.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="loading"><div className="spinner"/>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◻</div>
          <div className="empty-title">No orders yet</div>
          <p>Create your first order to get started.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td className="td-mono" style={{ color: 'var(--text-muted)' }}>#{o.id}</td>
                  <td style={{ fontWeight: 500 }}>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                  <td>{o.items?.length || 0} item(s)</td>
                  <td className="td-mono">${o.total_amount.toFixed(2)}</td>
                  <td><span className="badge badge-blue">{o.status}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setViewOrder(o.id)}>View</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Cancel</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <OrderModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); setMessage('Order created successfully.'); load(); }}
        />
      )}

      {viewOrder && <OrderDetail orderId={viewOrder} onClose={() => setViewOrder(null)} />}
    </div>
  );
}
