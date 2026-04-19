// src/pages/DashboardPage.jsx
import React, { useEffect, useState } from 'react'
import { usersApi, productsApi, ordersApi, paymentsApi } from '../api'
import { Card, SectionTitle } from '../components/ui'

function StatCard({ icon, label, value, sub, color = 'var(--accent)' }) {
  return (
    <Card style={{ textAlign: 'center', padding: 24 }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
    </Card>
  )
}

function EndpointRow({ method, path, desc }) {
  const colors = { GET: '#00ff88', POST: '#60a5fa', PATCH: '#f59e0b', DELETE: '#ef4444' }
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px',
      borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 12,
    }}>
      <span style={{
        color: colors[method] || '#fff', minWidth: 52, fontWeight: 700,
        background: colors[method] + '18', borderRadius: 4, padding: '2px 6px', textAlign: 'center',
      }}>{method}</span>
      <span style={{ color: 'var(--text)', flex: 1 }}>{path}</span>
      <span style={{ color: 'var(--text2)', fontSize: 11 }}>{desc}</span>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, payments: 0, revenue: 0 })

  useEffect(() => {
    Promise.all([
      usersApi.list(),
      productsApi.list({ limit: 100 }),
      ordersApi.list(),
      paymentsApi.list(),
    ]).then(([u, p, o, pay]) => {
      const successPayments = pay.data.filter(x => x.status === 'success')
      const revenue = successPayments.reduce((acc, x) => acc + x.amount, 0)
      setStats({
        users: u.data.length,
        products: p.data.length,
        orders: o.data.length,
        payments: pay.data.length,
        revenue,
      })
    }).catch(() => {})
  }, [])

  return (
    <div>
      <SectionTitle icon="⚡" title="Dashboard" subtitle="Live stats from the FastAPI backend" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 28 }}>
        <StatCard icon="👤" label="USERS"    value={stats.users}    color="var(--accent)" />
        <StatCard icon="📦" label="PRODUCTS" value={stats.products} color="#60a5fa" />
        <StatCard icon="🛍" label="ORDERS"   value={stats.orders}   color="var(--accent3)" />
        <StatCard icon="💳" label="PAYMENTS" value={stats.payments} color="#a78bfa" />
        <StatCard icon="💰" label="REVENUE"  value={`$${stats.revenue.toFixed(0)}`} color="var(--accent)" sub="from successful payments" />
      </div>

      <Card>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
          ALL ENDPOINTS  ·  visit <span style={{ color: 'var(--accent)' }}>http://localhost:8000/docs</span> for interactive Swagger UI
        </p>
        {[
          { method: 'GET',    path: '/users',                  desc: 'List users (role, skip, limit)' },
          { method: 'POST',   path: '/users',                  desc: 'Create user' },
          { method: 'GET',    path: '/users/{id}',             desc: 'Get user by ID' },
          { method: 'PUT',    path: '/users/{id}',             desc: 'Update user' },
          { method: 'DELETE', path: '/users/{id}',             desc: 'Delete user' },
          { method: 'POST',   path: '/users/login',            desc: 'Simulated login' },
          { method: 'GET',    path: '/products',               desc: 'List + search + filter' },
          { method: 'POST',   path: '/products',               desc: 'Create product' },
          { method: 'GET',    path: '/products/{id}',          desc: 'Get product' },
          { method: 'PATCH',  path: '/products/{id}',          desc: 'Partial update (exclude_unset)' },
          { method: 'DELETE', path: '/products/{id}',          desc: 'Delete product' },
          { method: 'GET',    path: '/products/categories/all',desc: 'Distinct categories' },
          { method: 'GET',    path: '/orders',                 desc: 'List orders (user_id, status)' },
          { method: 'POST',   path: '/orders',                 desc: 'Place order (stock check)' },
          { method: 'PATCH',  path: '/orders/{id}/status',     desc: 'Update order status' },
          { method: 'DELETE', path: '/orders/{id}',            desc: 'Cancel + restore stock' },
          { method: 'GET',    path: '/payments',               desc: 'List all payments' },
          { method: 'POST',   path: '/payments',               desc: 'Simulate payment (80/20)' },
          { method: 'POST',   path: '/payments/{id}/refund',   desc: 'Refund payment' },
        ].map((e, i) => <EndpointRow key={i} {...e} />)}
      </Card>
    </div>
  )
}
