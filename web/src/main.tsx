import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
  <StrictMode>
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <App />
      </div>
    </div>
  </StrictMode>
  </BrowserRouter>,
)
