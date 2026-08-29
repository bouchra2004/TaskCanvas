import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '12px',
          background: '#fff',
          color: '#374151',
          border: '1px solid #fef2bd',
          fontSize: '14px',
        },
      }}
    />
    <App />
  </StrictMode>,
)