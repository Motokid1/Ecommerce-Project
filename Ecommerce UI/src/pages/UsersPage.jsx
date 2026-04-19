// src/pages/UsersPage.jsx
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { usersApi } from '../api'
import { Card, Btn, SectionTitle, Empty, Field, Badge } from '../components/ui'

export default function UsersPage() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [roleFilter, setRoleFilter] = useState('')
  const [loginResult, setLoginResult] = useState(null)

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' })
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })

  const load = async () => {
    setLoading(true)
    try {
      const params = roleFilter ? { role: roleFilter } : {}
      const res = await usersApi.list(params)
      setUsers(res.data)
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [roleFilter])

  const handleCreate = async () => {
    if (!form.name || !form.email || !form.password) return toast.error('Fill in all fields')
    try {
      await usersApi.create(form)
      toast.success(`User "${form.name}" created!`)
      setForm({ name: '', email: '', password: '', role: 'customer' })
      setShowForm(false)
      load()
    } catch (e) { toast.error(e.message) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}"?`)) return
    try {
      await usersApi.remove(id)
      toast.success('User deleted')
      load()
    } catch (e) { toast.error(e.message) }
  }

  const handleLogin = async () => {
    try {
      const res = await usersApi.login(loginForm)
      setLoginResult(res.data)
      toast.success('Login successful!')
    } catch (e) {
      toast.error(e.message)
      setLoginResult(null)
    }
  }

  return (
    <div>
      <SectionTitle icon="👤" title="Users" subtitle="GET /users · POST /users · DELETE /users/{id} · POST /users/login" />

      {/* Controls */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Field label="FILTER BY ROLE" style={{ minWidth: 160 }}>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              <option value="">All roles</option>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </Field>
          <Btn variant="purple" onClick={() => { setShowForm(v => !v); setShowLogin(false) }}>
            {showForm ? '✕ Cancel' : '+ New User'}
          </Btn>
          <Btn variant="secondary" onClick={() => { setShowLogin(v => !v); setShowForm(false) }}>
            {showLogin ? '✕ Cancel' : '🔐 Login'}
          </Btn>
        </div>
      </Card>

      {/* Create form */}
      {showForm && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--accent2)' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent2)', marginBottom: 12 }}>POST /users</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
            <Field label="NAME *"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="EMAIL *"><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="PASSWORD *"><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></Field>
            <Field label="ROLE">
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
          </div>
          <Btn onClick={handleCreate} style={{ marginTop: 14 }}>✓ Create User</Btn>
        </Card>
      )}

      {/* Login form */}
      {showLogin && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--accent3)' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent3)', marginBottom: 12 }}>POST /users/login</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <Field label="EMAIL" style={{ flex: 1, minWidth: 180 }}><input value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="alice@example.com" /></Field>
            <Field label="PASSWORD" style={{ flex: 1, minWidth: 160 }}><input type="password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="hashed_pw1" /></Field>
            <Btn onClick={handleLogin} style={{ background: 'var(--accent3)', color: '#000' }}>🔐 Login</Btn>
          </div>
          {loginResult && (
            <div style={{ marginTop: 12, background: 'var(--bg3)', borderRadius: 6, padding: 12 }}>
              <p style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)' }}>✓ Logged in as {loginResult.name}</p>
              <p style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)', marginTop: 4, wordBreak: 'break-all' }}>
                Token: {loginResult.token}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Users list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {users.length === 0 && !loading && <Empty message="No users found." />}
        {users.map(u => (
          <Card key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: u.role === 'admin' ? 'var(--accent2)' : 'var(--bg3)',
                border: '2px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, flexShrink: 0,
              }}>
                {u.name[0].toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 600 }}>{u.name}</p>
                <p style={{ fontSize: 12, color: 'var(--text2)' }}>{u.email}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Badge label={u.role} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>#{u.id}</span>
              <Btn variant="danger" onClick={() => handleDelete(u.id, u.name)} style={{ padding: '5px 12px', fontSize: 11 }}>🗑</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
