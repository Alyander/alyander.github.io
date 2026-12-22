
import { Navigate, Route, Routes } from 'react-router'
import Home from './pages/home'
import QR from './pages/qr'

function App() {

  return (
     <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/qrcode" element={<QR />} />
            <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  )
}

export default App
