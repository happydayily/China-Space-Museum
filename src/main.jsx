import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './data-components.css'
import './mission-layout.css'
import './mission-process.css'
import './halls.css'
import './exhibition-theme.css'
import './museum.css'
import './exhibit.css'
import './responsive.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
)
