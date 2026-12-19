import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './data-components.css'
import './v4.css'
import './mission-process.css'
import './v5.css'
import './e3.css'
import './museum.css'
import './exhibit.css'
import './responsive.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
)
