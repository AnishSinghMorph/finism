import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import './index.css'
import App from './App'

// static hosts (GitHub Pages) serve /page/ for /page: drop the trailing slash so routes, titles and the menu match
const { pathname: path, search, hash } = window.location
if (path.length > 1 && path.endsWith('/')) window.history.replaceState(null, '', path.replace(/\/+$/, '') + search + hash)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
