import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import ShareView from './ShareView.jsx'
import './styles.css'

const isSharePage = /^\/share\/?$/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>{isSharePage ? <ShareView /> : <App />}</StrictMode>,
)
