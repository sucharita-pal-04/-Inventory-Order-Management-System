import React, { useEffect, useState } from 'react';
import { getDashboard } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/>Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">System overview at a glance</div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.total_products}</div>
        </div>
        <div className="stat-card pink">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{stats.total_customers}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.total_orders}</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">Low Stock Items</div>
          <div className="stat-value">{stats.low_stock_products.length}</div>
        </div>
      </div>

      {stats.low_stock_products.length > 0 && (
        <div className="card">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, marginBottom: 16 }}>
            ⚠ Low Stock Alert
          </div>
          <div className="table-wrapper" style={{ borderRadius: 10 }}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty Left</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {stats.low_stock_products.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td className="td-mono">{p.sku}</td>
                    <td>
                      <span className={`badge ${p.quantity === 0 ? 'badge-red' : 'badge-orange'}`}>
                        {p.quantity}
                      </span>
                    </td>
                    <td className="td-mono">${p.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {stats.low_stock_products.length === 0 && (
        <div className="card">
          <div style={{ color: 'var(--success)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
            ✓ All products have sufficient stock (above 10 units)
          </div>
        </div>
      )}
    </div>
  );
}
