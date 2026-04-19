// src/App.jsx
import React, { useState } from 'react'
import DashboardPage from './pages/DashboardPage'
import ProductsPage  from './pages/ProductsPage'
import UsersPage     from './pages/UsersPage'
import OrdersPage    from './pages/OrdersPage'
import PaymentsPage  from './pages/PaymentsPage'

const TABS = [
  { id: 'dashboard', label: 'Dashboard',  icon: '⚡' },
  { id: 'products',  label: 'Products',   icon: '📦' },
  { id: 'users',     label: 'Users',      icon: '👤' },
  { id: 'orders',    label: 'Orders',     icon: '🛍' },
  { id: 'payments',  label: 'Payments',   icon: '💳' },
]

const PAGE = {
  dashboard: DashboardPage,
  products:  ProductsPage,
  users:     UsersPage,
  orders:    OrdersPage,
  payments:  PaymentsPage,
}

export default function App() {
  const [active, setActive] = useState('dashboard')
  const [sideOpen, setSideOpen] = useState(false)
  const PageComponent = PAGE[active]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Sidebar ───────────────────────────────────────── */}
      <nav style={{
        width: 220, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh',
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: 'var(--accent)', fontWeight: 700 }}>
            ⚡ ECOMM API
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text2)', marginTop: 3 }}>
            FastAPI + React
          </div>
        </div>

        {/* Nav items */}
        <div style={{ flex: 1, padding: '12px 8px' }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                width: '100%', textAlign: 'left', padding: '10px 14px',
                borderRadius: 6, marginBottom: 2,
                background: active === tab.id ? 'rgba(0,255,136,0.08)' : 'transparent',
                color:      active === tab.id ? 'var(--accent)' : 'var(--text2)',
                border:     active === tab.id ? '1px solid rgba(0,255,136,0.2)' : '1px solid transparent',
                fontFamily: 'var(--mono)', fontSize: 13, fontWeight: active === tab.id ? 700 : 400,
                transition: 'all 0.12s',
              }}
            >
              <span style={{ fontSize: 16 }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Footer hint */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noreferrer"
            style={{
              fontFamily: 'var(--mono)', fontSize: 11,
              color: 'var(--accent2)', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            📖 Swagger UI ↗
          </a>
        </div>
      </nav>

      {/* ── Main content ──────────────────────────────────── */}
      <main style={{ flex: 1, padding: 28, overflowY: 'auto', maxWidth: 1000 }}>
        {/* Top bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 28, paddingBottom: 16, borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>
            🟢 <span style={{ color: 'var(--accent)' }}>localhost:8000</span>
            <span style={{ marginLeft: 8 }}>→</span>
            <span style={{ marginLeft: 8, color: 'var(--text2)' }}>localhost:5173</span>
            <span style={{ marginLeft: 8, color: '#00ff88' }}>[CORS ✓]</span>
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>
            FastAPI v0.111 · Pydantic v2
          </div>
        </div>

        <PageComponent />
      </main>
    </div>
  )
}
