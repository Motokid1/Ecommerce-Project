// src/pages/OrdersPage.jsx
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { ordersApi, productsApi } from '../api'
import { Card, Btn, SectionTitle, Empty, Field, Badge } from '../components/ui'

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function OrdersPage() {
  const [orders,   setOrders]   = useState([])
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [userFilter,   setUserFilter]   = useState('')

  // Order form state
  const [userId,    setUserId]    = useState('1')
  const [cartItems, setCartItems] = useState([{ product_id: '', quantity: 1 }])

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (statusFilter) params.status  = statusFilter
      if (userFilter)   params.user_id = userFilter
      const res = await ordersApi.list(params)
      setOrders(res.data)
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    load()
    productsApi.list().then(r => setProducts(r.data)).catch(() => {})
  }, [statusFilter, userFilter])

  const addItem = () => setCartItems([...cartItems, { product_id: '', quantity: 1 }])
  const removeItem = (i) => setCartItems(cartItems.filter((_, idx) => idx !== i))
  const updateItem = (i, key, val) => {
    const next = [...cartItems]; next[i] = { ...next[i], [key]: val }; setCartItems(next)
  }

  const handleCreate = async () => {
    const items = cartItems.filter(i => i.product_id && i.quantity > 0)
    if (!userId || items.length === 0) return toast.error('Add at least one item')
    try {
      const res = await ordersApi.create({
        user_id: parseInt(userId),
        items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })),
      })
      toast.success(`Order #${res.data.id} placed! Total: $${res.data.total_amount}`)
      setShowForm(false)
      setCartItems([{ product_id: '', quantity: 1 }])
      load()
    } catch (e) { toast.error(e.message) }
  }

  const handleStatus = async (id, status) => {
    try {
      await ordersApi.updateStatus(id, status)
      toast.success(`Order #${id} → ${status}`)
      load()
    } catch (e) { toast.error(e.message) }
  }

  const handleCancel = async (id) => {
    if (!confirm(`Cancel order #${id}? Stock will be restored.`)) return
    try {
      await ordersApi.cancel(id)
      toast.success(`Order #${id} cancelled`)
      load()
    } catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <SectionTitle icon="🛍" title="Orders" subtitle="GET /orders · POST /orders · PATCH /orders/{id}/status · DELETE /orders/{id}" />

      {/* Controls */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Field label="STATUS FILTER" style={{ minWidth: 150 }}>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="USER ID FILTER" style={{ minWidth: 120 }}>
            <input value={userFilter} onChange={e => setUserFilter(e.target.value)} placeholder="e.g. 1" />
          </Field>
          <Btn variant="purple" onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Cancel' : '+ Place Order'}
          </Btn>
        </div>
      </Card>

      {/* Create order form */}
      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--accent2)' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent2)', marginBottom: 12 }}>POST /orders</p>
          <Field label="USER ID" style={{ marginBottom: 12, maxWidth: 140 }}>
            <input value={userId} onChange={e => setUserId(e.target.value)} />
          </Field>
          {cartItems.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-end' }}>
              <Field label={`PRODUCT ${i + 1}`} style={{ flex: 2 }}>
                <select value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                  <option value="">Select product…</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (${p.price}) — stock: {p.stock}</option>
                  ))}
                </select>
              </Field>
              <Field label="QTY" style={{ width: 80 }}>
                <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} />
              </Field>
              {cartItems.length > 1 && (
                <Btn variant="danger" onClick={() => removeItem(i)} style={{ padding: '8px 10px' }}>✕</Btn>
              )}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Btn variant="ghost" onClick={addItem}>+ Add Item</Btn>
            <Btn onClick={handleCreate}>✓ Place Order</Btn>
          </div>
        </Card>
      )}

      {/* Orders list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {orders.length === 0 && !loading && <Empty message="No orders yet. Place one above!" />}
        {orders.map(o => (
          <Card key={o.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>Order #{o.id}</span>
                  <Badge label={o.status} />
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>User #{o.user_id}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {o.items.map((item, idx) => (
                    <span key={idx} style={{
                      background: 'var(--bg3)', border: '1px solid var(--border)',
                      borderRadius: 4, padding: '2px 8px', fontSize: 12, fontFamily: 'var(--mono)',
                    }}>
                      P#{item.product_id} × {item.quantity} @ ${item.unit_price}
                    </span>
                  ))}
                </div>
                <p style={{ marginTop: 6, color: 'var(--accent)', fontFamily: 'var(--mono)', fontSize: 14 }}>
                  Total: ${o.total_amount.toFixed(2)}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {o.status === 'pending' && <Btn variant="secondary" style={{ fontSize: 11 }} onClick={() => handleStatus(o.id, 'confirmed')}>Confirm</Btn>}
                {o.status === 'confirmed' && <Btn variant="secondary" style={{ fontSize: 11 }} onClick={() => handleStatus(o.id, 'shipped')}>Ship</Btn>}
                {o.status === 'shipped'   && <Btn variant="secondary" style={{ fontSize: 11 }} onClick={() => handleStatus(o.id, 'delivered')}>Deliver</Btn>}
                {['pending', 'confirmed'].includes(o.status) && (
                  <Btn variant="danger" style={{ fontSize: 11 }} onClick={() => handleCancel(o.id)}>Cancel</Btn>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
