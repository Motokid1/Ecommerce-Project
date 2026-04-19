import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a1a2e',
          color: '#e2e8f0',
          border: '1px solid #00ff88',
          fontFamily: "'Space Mono', monospace",
          fontSize: '13px',
        },
      }}
    />
    <App />
  </React.StrictMode>
)
