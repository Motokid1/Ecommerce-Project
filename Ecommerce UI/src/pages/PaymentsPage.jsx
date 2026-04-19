// src/pages/PaymentsPage.jsx
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { paymentsApi, ordersApi } from '../api'
import { Card, Btn, SectionTitle, Empty, Field, Badge } from '../components/ui'

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ order_id: '', user_id: '1', method: 'card' })

  const loadPayments = async () => {
    setLoading(true)
    try {
      const res = await paymentsApi.list()
      setPayments(res.data)
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const loadOrders = async () => {
    try {
      const res = await ordersApi.list()
      setOrders(res.data.filter(o => o.status === 'pending'))
    } catch {}
  }

  useEffect(() => { loadPayments(); loadOrders() }, [])

  const handlePay = async () => {
    if (!form.order_id) return toast.error('Select an order')
    try {
      const res = await paymentsApi.process({
        order_id: parseInt(form.order_id),
        user_id:  parseInt(form.user_id),
        method:   form.method,
      })
      const p = res.data
      if (p.status === 'success') {
        toast.success(`✅ Payment successful! TxnID: ${p.transaction_id}`)
      } else {
        toast.error('❌ Payment failed (simulated). Try again!')
      }
      setShowForm(false)
      loadPayments(); loadOrders()
    } catch (e) { toast.error(e.message) }
  }

  const handleRefund = async (id) => {
    if (!confirm('Refund this payment? Order will be cancelled.')) return
    try {
      await paymentsApi.refund(id)
      toast.success('Payment refunded')
      loadPayments()
    } catch (e) { toast.error(e.message) }
  }

  const statusColor = { success: '#00ff88', failed: '#ef4444', refunded: '#f59e0b', pending: '#94a3b8' }

  return (
    <div>
      <SectionTitle icon="💳" title="Payments" subtitle="POST /payments · POST /payments/{id}/refund · Background Tasks · Dependency Injection" />

      {/* Info box explaining simulation */}
      <Card style={{ marginBottom: 16, borderColor: '#2d2000', background: '#1a1200' }}>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent3)' }}>
          ⚡ Payment Simulation: 80% success / 20% failure  |  Background task sends email after response  |  Uses Dependency Injection to validate order
        </p>
      </Card>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Btn variant="purple" onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Cancel' : '💳 Process Payment'}
        </Btn>
      </div>

      {/* Payment form */}
      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--accent2)' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent2)', marginBottom: 12 }}>POST /payments</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            <Field label="ORDER (pending only)">
              <select value={form.order_id} onChange={e => setForm({ ...form, order_id: e.target.value })}>
                <option value="">Select order…</option>
                {orders.map(o => (
                  <option key={o.id} value={o.id}>#{o.id} — ${o.total_amount} (User #{o.user_id})</option>
                ))}
              </select>
            </Field>
            <Field label="USER ID">
              <input value={form.user_id} onChange={e => setForm({ ...form, user_id: e.target.value })} />
            </Field>
            <Field label="PAYMENT METHOD">
              <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
                <option value="card">💳 Card</option>
                <option value="upi">📱 UPI</option>
                <option value="wallet">👛 Wallet</option>
              </select>
            </Field>
          </div>
          <Btn onClick={handlePay} style={{ marginTop: 14 }}>⚡ Process Payment</Btn>
          {orders.length === 0 && (
            <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>
              No pending orders. Place an order first!
            </p>
          )}
        </Card>
      )}

      {/* Payments list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {payments.length === 0 && !loading && <Empty message="No payments yet." />}
        {payments.map(p => (
          <Card key={p.id} style={{ borderLeft: `3px solid ${statusColor[p.status] || '#333'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>Payment #{p.id}</span>
                  <Badge label={p.status} />
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>
                    {p.method.toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text2)' }}>
                  Order #{p.order_id} · User #{p.user_id} · <span style={{ color: 'var(--accent)', fontFamily: 'var(--mono)' }}>${p.amount.toFixed(2)}</span>
                </p>
                {p.transaction_id && (
                  <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>
                    TxnID: {p.transaction_id}
                  </p>
                )}
              </div>
              {p.status === 'success' && (
                <Btn variant="ghost" style={{ fontSize: 11 }} onClick={() => handleRefund(p.id)}>↩ Refund</Btn>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
