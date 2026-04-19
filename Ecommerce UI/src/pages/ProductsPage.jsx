// src/pages/ProductsPage.jsx
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { productsApi } from '../api'
import { Card, Btn, SectionTitle, Empty, Field, Badge } from '../components/ui'

export default function ProductsPage() {
  const [products,  setProducts]  = useState([])
  const [search,    setSearch]    = useState('')
  const [category,  setCategory]  = useState('')
  const [categories, setCategories] = useState([])
  const [loading,   setLoading]   = useState(false)
  const [showForm,  setShowForm]  = useState(false)
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', category: '' })

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search)   params.search   = search
      if (category) params.category = category
      const res = await productsApi.list(params)
      setProducts(res.data)
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const loadCategories = async () => {
    try {
      const res = await productsApi.categories()
      setCategories(res.data)
    } catch {}
  }

  useEffect(() => { load(); loadCategories() }, [])

  const handleCreate = async () => {
    if (!form.name || !form.price || !form.stock || !form.category) {
      return toast.error('Fill in all fields')
    }
    try {
      await productsApi.create({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) })
      toast.success('Product created!')
      setForm({ name: '', description: '', price: '', stock: '', category: '' })
      setShowForm(false)
      load(); loadCategories()
    } catch (e) { toast.error(e.message) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await productsApi.remove(id)
      toast.success('Product deleted')
      load()
    } catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <SectionTitle icon="📦" title="Products" subtitle="GET /products · POST /products · PATCH /products/{id} · DELETE /products/{id}" />

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Field label="SEARCH" style={{ flex: 2, minWidth: 160 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="laptop, mug…" onKeyDown={e => e.key === 'Enter' && load()} />
          </Field>
          <Field label="CATEGORY" style={{ flex: 1, minWidth: 140 }}>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Btn onClick={load} disabled={loading}>
            {loading ? '…' : '🔍 Search'}
          </Btn>
          <Btn variant="purple" onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Cancel' : '+ New Product'}
          </Btn>
        </div>
      </Card>

      {/* Create form */}
      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--accent2)' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent2)', marginBottom: 12 }}>POST /products</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            <Field label="NAME *"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="PRICE *"><input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="9.99" /></Field>
            <Field label="STOCK *"><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="100" /></Field>
            <Field label="CATEGORY *"><input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Electronics" /></Field>
          </div>
          <Btn onClick={handleCreate} style={{ marginTop: 14 }}>✓ Create Product</Btn>
        </Card>
      )}

      {/* Product list */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {products.length === 0 && !loading && <Empty message="No products found." />}
        {products.map(p => (
          <Card key={p.id} style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>#{p.id}</span>
              <Badge label={p.category} />
            </div>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</p>
            <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>{p.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--mono)', color: 'var(--accent)', fontSize: 16, fontWeight: 700 }}>
                ${p.price.toFixed(2)}
              </span>
              <span style={{ fontSize: 12, color: p.stock < 5 ? 'var(--danger)' : 'var(--text2)' }}>
                Stock: {p.stock}
              </span>
            </div>
            <Btn variant="danger" onClick={() => handleDelete(p.id, p.name)} style={{ marginTop: 12, width: '100%', fontSize: 11 }}>
              🗑 Delete
            </Btn>
          </Card>
        ))}
      </div>
    </div>
  )
}
