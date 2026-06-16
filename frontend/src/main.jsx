import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ECD_LOGO_SRC } from './branding'
import './index.css'

const favicon = document.querySelector('link[rel="icon"]')
if (favicon && ECD_LOGO_SRC !== '/ecd-logo.svg') {
  favicon.href = ECD_LOGO_SRC
}
const appleIcon = document.querySelector('link[rel="apple-touch-icon"]')
if (appleIcon && ECD_LOGO_SRC !== '/ecd-logo.svg') {
  appleIcon.href = ECD_LOGO_SRC
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
