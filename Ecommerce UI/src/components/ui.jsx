// src/components/ui.jsx  – shared building blocks

import React from 'react'

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: 20,
      ...style,
    }}>
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────
const badgeColors = {
  pending:   { bg: '#2d2000', color: '#f59e0b', border: '#92400e' },
  confirmed: { bg: '#0d2d1a', color: '#00ff88', border: '#065f46' },
  shipped:   { bg: '#0d1a2d', color: '#60a5fa', border: '#1e3a5f' },
  delivered: { bg: '#1a0d2d', color: '#a78bfa', border: '#4c1d95' },
  cancelled: { bg: '#2d0d0d', color: '#ef4444', border: '#7f1d1d' },
  success:   { bg: '#0d2d1a', color: '#00ff88', border: '#065f46' },
  failed:    { bg: '#2d0d0d', color: '#ef4444', border: '#7f1d1d' },
  refunded:  { bg: '#1a1a0d', color: '#fbbf24', border: '#78350f' },
  admin:     { bg: '#1a0d2d', color: '#a78bfa', border: '#4c1d95' },
  customer:  { bg: '#0d1a2d', color: '#60a5fa', border: '#1e3a5f' },
}

export function Badge({ label }) {
  const c = badgeColors[label?.toLowerCase()] || { bg: '#1a1a35', color: '#94a3b8', border: '#2a2a50' }
  return (
    <span style={{
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      borderRadius: 99, padding: '2px 10px', fontSize: 11,
      fontFamily: 'var(--mono)', fontWeight: 700, letterSpacing: 1,
    }}>
      {label?.toUpperCase()}
    </span>
  )
}

// ── Button variants ───────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', style = {}, disabled = false }) {
  const styles = {
    primary:  { background: 'var(--accent)',  color: '#000', fontWeight: 700 },
    secondary:{ background: 'var(--bg3)',     color: 'var(--text)', border: '1px solid var(--border)' },
    danger:   { background: 'var(--danger)',  color: '#fff' },
    purple:   { background: 'var(--accent2)', color: '#fff' },
    ghost:    { background: 'transparent',    color: 'var(--text2)', border: '1px solid var(--border)' },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...styles[variant], ...style }}
    >
      {children}
    </button>
  )
}

// ── Section header ────────────────────────────────────────────
export function SectionTitle({ icon, title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h2 style={{ fontFamily: 'var(--mono)', fontSize: 18, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>{icon}</span> {title}
      </h2>
      {subtitle && <p style={{ color: 'var(--text2)', fontSize: 13, marginTop: 4 }}>{subtitle}</p>}
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return (
    <span style={{
      display: 'inline-block', width: 14, height: 14,
      border: '2px solid var(--border)', borderTopColor: 'var(--accent)',
      borderRadius: '50%', animation: 'spin 0.6s linear infinite',
    }} />
  )
}

// ── Empty state ───────────────────────────────────────────────
export function Empty({ message = 'No data yet.' }) {
  return (
    <p style={{ color: 'var(--text2)', fontFamily: 'var(--mono)', fontSize: 13, textAlign: 'center', padding: 24 }}>
      {message}
    </p>
  )
}

// ── Label + Input helper ──────────────────────────────────────
export function Field({ label, children, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, ...style }}>
      <label style={{ fontSize: 12, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{label}</label>
      {children}
    </div>
  )
}

// ── Inject keyframe globally once ────────────────────────────
if (typeof document !== 'undefined' && !document.getElementById('spin-kf')) {
  const s = document.createElement('style')
  s.id = 'spin-kf'
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }'
  document.head.appendChild(s)
}
